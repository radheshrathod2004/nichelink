const express = require('express');
const mongoose = require('mongoose');
const Roadmap = require('../models/Roadmap');
const UserProgress = require('../models/UserProgress');
const SectorPortal = require('../models/SectorPortal');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const { POINTS, awardPoints } = require('../utils/reputation');

const router = express.Router();

const computeStats = (roadmap, progress) => {
  const validIds = new Set((roadmap.steps || []).map((s) => s._id.toString()));
  const completedIds = (progress?.completedSteps || [])
    .map((id) => id.toString())
    .filter((id) => validIds.has(id));
  const totalSteps = roadmap.steps?.length || 0;
  const completedCount = completedIds.length;
  const progressPercent = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;
  return {
    completedSteps: completedIds,
    completedCount,
    totalSteps,
    progressPercent,
    isCompleted: totalSteps > 0 && completedCount === totalSteps,
    notes: progress?.notes || '',
    lastStudiedAt: progress?.lastStudiedAt || null,
  };
};

// GET /api/roadmaps — list all learning roadmaps with user progress
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { sector, level, search } = req.query;
    const filter = {};
    if (level && level !== 'All') filter.level = level;
    if (sector && sector !== 'All') {
      if (mongoose.Types.ObjectId.isValid(sector)) {
        filter.sector = sector;
      } else {
        const portal = await SectorPortal.findOne({ slug: sector.toLowerCase() }).select('_id');
        if (!portal) {
          return res.json({
            roadmaps: [],
            summary: { enrolledCount: 0, completedRoadmaps: 0, totalCompletedSteps: 0, overallPercent: 0 },
          });
        }
        filter.sector = portal._id;
      }
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'steps.title': { $regex: search, $options: 'i' } },
      ];
    }

    const roadmaps = await Roadmap.find(filter)
      .populate('sector', 'name slug accentColor icon group')
      .sort({ createdAt: 1 })
      .lean();

    const progressMap = new Map();
    if (req.user) {
      const progresses = await UserProgress.find({ user: req.user._id }).lean();
      for (const p of progresses) {
        progressMap.set(p.roadmap.toString(), p);
      }
    }

    let enrolledCount = 0;
    let completedRoadmaps = 0;
    let totalCompletedSteps = 0;
    let totalAllSteps = 0;

    const enriched = roadmaps.map((r) => {
      const prog = progressMap.get(r._id.toString());
      const stats = computeStats(r, prog);
      totalAllSteps += stats.totalSteps;
      totalCompletedSteps += stats.completedCount;
      if (stats.completedCount > 0) enrolledCount++;
      if (stats.isCompleted) completedRoadmaps++;
      return {
        ...r,
        ...stats,
      };
    });

    res.json({
      roadmaps: enriched,
      summary: {
        enrolledCount,
        completedRoadmaps,
        totalCompletedSteps,
        totalSteps: totalAllSteps,
        overallPercent: totalAllSteps > 0 ? Math.round((totalCompletedSteps / totalAllSteps) * 100) : 0,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/roadmaps/:idOrSlug — detailed roadmap + steps + user progress
router.get('/:idOrSlug', optionalAuth, async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const roadmap = await Roadmap.findOne(query)
      .populate('sector', 'name slug accentColor icon group')
      .lean();

    if (!roadmap) {
      return res.status(404).json({ message: 'Learning roadmap not found.' });
    }

    const progress = req.user
      ? await UserProgress.findOne({ user: req.user._id, roadmap: roadmap._id }).lean()
      : null;

    const stats = computeStats(roadmap, progress);
    const doneSet = new Set(stats.completedSteps);
    const nextStep = (roadmap.steps || []).find((s) => !doneSet.has(s._id.toString())) || null;

    res.json({
      roadmap: {
        ...roadmap,
        ...stats,
        nextStep,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/roadmaps/:id/toggle-step — toggle a milestone step completion
router.post('/:id/toggle-step', protect, async (req, res, next) => {
  try {
    const { stepId } = req.body;
    if (!stepId || !mongoose.Types.ObjectId.isValid(stepId)) {
      return res.status(400).json({ message: 'Valid stepId is required.' });
    }

    const roadmap = await Roadmap.findById(req.params.id).lean();
    if (!roadmap) {
      return res.status(404).json({ message: 'Learning roadmap not found.' });
    }

    const stepExists = (roadmap.steps || []).some((s) => s._id.toString() === stepId);
    if (!stepExists) {
      return res.status(404).json({ message: 'Milestone step not found in this roadmap.' });
    }

    let progress = await UserProgress.findOne({
      user: req.user._id,
      roadmap: roadmap._id,
    });

    if (!progress) {
      progress = new UserProgress({
        user: req.user._id,
        roadmap: roadmap._id,
        completedSteps: [],
      });
    }

    const exists = progress.completedSteps.some((id) => id.toString() === stepId);
    if (exists) {
      progress.completedSteps = progress.completedSteps.filter((id) => id.toString() !== stepId);
    } else {
      progress.completedSteps.push(stepId);
    }
    progress.lastStudiedAt = new Date();
    await progress.save();

    const stepObj = (roadmap.steps || []).find((s) => s._id.toString() === stepId);
    await awardPoints({
      userId: req.user._id,
      points: !exists ? POINTS.ROADMAP_STEP_COMPLETED : -POINTS.ROADMAP_STEP_COMPLETED,
      action: 'ROADMAP_STEP_COMPLETED',
      description: !exists
        ? `Completed milestone "${(stepObj?.title || '').slice(0, 48)}"`
        : `Unchecked milestone "${(stepObj?.title || '').slice(0, 48)}"`,
      statField: 'roadmapStepsDone',
      statDelta: !exists ? 1 : -1,
    });

    const stats = computeStats(roadmap, progress);
    const doneSet = new Set(stats.completedSteps);
    const nextStep = (roadmap.steps || []).find((s) => !doneSet.has(s._id.toString())) || null;

    res.json({
      toggledStepId: stepId,
      completed: !exists,
      ...stats,
      nextStep,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/roadmaps/:id/notes — save personal learning notes
router.put('/:id/notes', protect, async (req, res, next) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id).select('_id');
    if (!roadmap) {
      return res.status(404).json({ message: 'Learning roadmap not found.' });
    }

    const notes = String(req.body.notes || '').slice(0, 2000);
    const progress = await UserProgress.findOneAndUpdate(
      { user: req.user._id, roadmap: roadmap._id },
      { $set: { notes, lastStudiedAt: new Date() } },
      { new: true, upsert: true }
    );

    res.json({ notes: progress.notes, lastStudiedAt: progress.lastStudiedAt });
  } catch (err) {
    next(err);
  }
});

// POST /api/roadmaps/:id/reset — reset step progress on a roadmap
router.post('/:id/reset', protect, async (req, res, next) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id).lean();
    if (!roadmap) {
      return res.status(404).json({ message: 'Learning roadmap not found.' });
    }

    await UserProgress.findOneAndUpdate(
      { user: req.user._id, roadmap: roadmap._id },
      { $set: { completedSteps: [], lastStudiedAt: new Date() } },
      { upsert: true }
    );

    res.json({
      completedSteps: [],
      completedCount: 0,
      totalSteps: roadmap.steps?.length || 0,
      progressPercent: 0,
      isCompleted: false,
      nextStep: roadmap.steps?.[0] || null,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/roadmaps (Admin only)
router.post('/', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { title, description, sector, level, estimatedWeeks, accentColor, steps } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }

    const roadmap = await Roadmap.create({
      title: title.trim(),
      description: description.trim(),
      sector: sector || null,
      level: level || 'Beginner',
      estimatedWeeks: Number(estimatedWeeks) || 6,
      accentColor: accentColor || '#4f46e5',
      steps: Array.isArray(steps) ? steps : [],
      createdBy: req.user._id,
    });

    res.status(201).json({ roadmap });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/roadmaps/:id (Admin only)
router.delete('/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const roadmap = await Roadmap.findById(req.params.id);
    if (!roadmap) {
      return res.status(404).json({ message: 'Learning roadmap not found.' });
    }
    await UserProgress.deleteMany({ roadmap: roadmap._id });
    await roadmap.deleteOne();
    res.json({ message: 'Roadmap deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
