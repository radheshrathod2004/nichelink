const express = require('express');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const SectorPortal = require('../models/SectorPortal');
const { protect, optionalAuth, requireProOrAdmin } = require('../middleware/auth');
const { POINTS, awardPoints } = require('../utils/reputation');

const router = express.Router();

// GET /api/projects
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { category, status, search, sector } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (status && status !== 'All') filter.status = status;
    if (sector && sector !== 'All') {
      if (mongoose.Types.ObjectId.isValid(sector)) {
        filter.sector = sector;
      } else {
        const portalDoc = await SectorPortal.findOne({ slug: sector.toLowerCase() }).select('_id');
        if (!portalDoc) return res.json({ projects: [] });
        filter.sector = portalDoc._id;
      }
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { skillsRequired: { $regex: search, $options: 'i' } },
      ];
    }

    const projects = await Project.find(filter)
      .populate('postedBy', 'name avatar headline role')
      .populate('community', 'name slug accentColor')
      .populate('sector', 'name slug accentColor')
      .populate('applicants.user', 'name avatar headline role')
      .sort({ status: -1, createdAt: -1 })
      .lean();

    const userId = req.user?._id?.toString();
    const enriched = projects.map((p) => {
      const isOwner = userId && p.postedBy?._id?.toString() === userId;
      const isAdmin = req.user?.role === 'Admin';
      return {
        ...p,
        applicantCount: p.applicants?.length || 0,
        hasApplied: userId
          ? p.applicants?.some((a) => a.user?._id?.toString() === userId)
          : false,
        // Only reveal applicant details to the project owner or Admin
        applicants: isOwner || isAdmin ? p.applicants : [],
      };
    });

    res.json({ projects: enriched });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects (ProMember or Admin)
router.post('/', protect, requireProOrAdmin, async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      compensation,
      commitment,
      skillsRequired,
      communityId,
      sectorId,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }

    const parsedSkills = Array.isArray(skillsRequired)
      ? skillsRequired
      : String(skillsRequired || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      category: category || 'Engineering',
      compensation: compensation?.trim() || 'Paid · Flexible',
      commitment: commitment || 'Contract',
      skillsRequired: parsedSkills.slice(0, 8),
      community: communityId || null,
      sector: sectorId || null,
      postedBy: req.user._id,
    });

    await awardPoints({
      userId: req.user._id,
      points: POINTS.PROJECT_POSTED,
      action: 'PROJECT_POSTED',
      description: `Posted collaboration "${project.title.slice(0, 50)}"`,
    });

    const populated = await Project.findById(project._id)
      .populate('postedBy', 'name avatar headline role')
      .populate('community', 'name slug accentColor')
      .populate('sector', 'name slug accentColor')
      .lean();

    res.status(201).json({
      project: { ...populated, applicantCount: 0, hasApplied: false, applicants: [] },
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/projects/:id (Owner or Admin)
router.put('/:id', protect, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (project.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'You can only update your own listings.' });
    }

    const { title, description, category, compensation, commitment, skillsRequired, status } =
      req.body;
    if (title !== undefined) project.title = title.trim();
    if (description !== undefined) project.description = description.trim();
    if (category !== undefined) project.category = category;
    if (compensation !== undefined) project.compensation = compensation.trim();
    if (commitment !== undefined) project.commitment = commitment;
    if (status !== undefined) project.status = status;
    if (skillsRequired !== undefined) {
      project.skillsRequired = (Array.isArray(skillsRequired)
        ? skillsRequired
        : String(skillsRequired).split(',')
      )
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, 8);
    }

    await project.save();
    res.json({ project });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:id (Owner or Admin)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (project.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'You can only delete your own listings.' });
    }

    await project.deleteOne();
    res.json({ message: 'Project listing deleted.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:id/apply (ProMember or Admin)
router.post('/:id/apply', protect, requireProOrAdmin, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }
    if (project.status === 'closed') {
      return res.status(400).json({ message: 'This listing is no longer accepting applications.' });
    }
    if (project.postedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot apply to your own listing.' });
    }

    const already = project.applicants.some(
      (a) => a.user.toString() === req.user._id.toString()
    );
    if (already) {
      return res.status(409).json({ message: 'You have already applied to this project.' });
    }

    project.applicants.push({
      user: req.user._id,
      message: (req.body.message || '').trim().slice(0, 500),
    });
    await project.save();

    res.status(201).json({
      message: 'Application submitted!',
      applicantCount: project.applicants.length,
      hasApplied: true,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
