import { useEffect, useRef } from 'react';
import Quill from 'quill';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

/**
 * Direct Quill 2 rich-text editor wrapper (avoids react-quill React peer warnings).
 * Supports headings, formatting, lists, code blocks, quotes, links, and inline image upload.
 */
export default function RichTextEditor({ value = '', onChange, placeholder = 'Write your post...' }) {
  const containerRef = useRef(null);
  const quillRef = useRef(null);
  const isInternalChange = useRef(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!containerRef.current || quillRef.current) return;

    const editorDiv = document.createElement('div');
    containerRef.current.appendChild(editorDiv);

    const quill = new Quill(editorDiv, {
      theme: 'snow',
      placeholder,
      modules: {
        toolbar: {
          container: [
            [{ header: [2, 3, false] }],
            ['bold', 'italic', 'underline', 'blockquote', 'code-block'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'image'],
            ['clean'],
          ],
          handlers: {
            image: () => {
              const input = document.createElement('input');
              input.setAttribute('type', 'file');
              input.setAttribute('accept', 'image/png,image/jpeg,image/webp,image/gif');
              input.click();
              input.onchange = async () => {
                const file = input.files?.[0];
                if (!file) return;
                const formData = new FormData();
                formData.append('image', file);
                try {
                  const { data } = await api.post('/posts/upload-image', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                  });
                  const range = quill.getSelection(true) || { index: quill.getLength() };
                  quill.insertEmbed(range.index, 'image', data.url);
                } catch (err) {
                  showToast(err.response?.data?.message || 'Image upload failed', 'error');
                }
              };
            },
          },
        },
      },
    });

    if (value) {
      quill.clipboard.dangerouslyPasteHTML(value);
    }

    quill.on('text-change', () => {
      isInternalChange.current = true;
      const html = quill.root.innerHTML === '<p><br></p>' ? '' : quill.root.innerHTML;
      onChange?.(html);
      setTimeout(() => {
        isInternalChange.current = false;
      }, 0);
    });

    quillRef.current = quill;

    return () => {
      quillRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const quill = quillRef.current;
    if (!quill || isInternalChange.current) return;
    if (value !== quill.root.innerHTML) {
      if (!value) {
        quill.setText('');
      } else {
        quill.clipboard.dangerouslyPasteHTML(value);
      }
    }
  }, [value]);

  return <div ref={containerRef} className="niche-quill" />;
}
