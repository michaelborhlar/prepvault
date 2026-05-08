import { useCallback, useState } from 'react';

/**
 * useDocxParser
 *
 * Parses a .docx file using the mammoth library (loaded via CDN script tag
 * or installed via npm). Extracts questions in this format:
 *
 * QUESTIONS DOCX FORMAT:
 *   Q1. What is the primary function of...?
 *   A. Option one
 *   B. Option two
 *   C. Option three
 *   D. Option four
 *   [blank line]
 *   Q2. Next question...
 *
 * ANSWERS DOCX FORMAT:
 *   1. B
 *   2. A
 *   3. C
 *   ...
 *
 * Questions can also include images — mammoth will extract them as base64 data URLs.
 */
export function useDocxParser() {
  const [parsing, setParsing] = useState(false);
  const [error, setError]     = useState(null);

  const parseQuestionsDoc = useCallback(async (file) => {
    setParsing(true);
    setError(null);
    try {
      const mammoth = await loadMammoth();
      const arrayBuffer = await file.arrayBuffer();

      // Extract with image conversion
      const images = {};
      const result = await mammoth.convertToHtml(
        { arrayBuffer },
        {
          convertImage: mammoth.images.imgElement(async (image) => {
            const base64 = await image.read('base64');
            const src = `data:${image.contentType};base64,${base64}`;
            return { src };
          }),
        }
      );

      const html = result.value;
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      // Collect all paragraphs and images
      const nodes = [...doc.body.childNodes];
      const questions = [];
      let currentQ = null;
      let qNumber = 0;

      for (const node of nodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const text = node.textContent.trim();
        if (!text && !node.querySelector('img')) continue;

        // Detect question line: starts with Q1. / 1. / Question 1
        const qMatch = text.match(/^(?:Q\.?\s*)?(\d+)[.)]\s+(.+)/i);
        if (qMatch) {
          if (currentQ) questions.push(currentQ);
          qNumber = parseInt(qMatch[1]);
          currentQ = {
            id: `q${qNumber}`,
            number: qNumber,
            text: qMatch[2].trim(),
            image: null,
            options: [],
          };
          // Check for image inside paragraph
          const img = node.querySelector('img');
          if (img) currentQ.image = img.src;
          continue;
        }

        // Detect option line: A. / A) / (A)
        const optMatch = text.match(/^[\(\[]?([A-Da-d])[\)\].]\s+(.+)/);
        if (optMatch && currentQ) {
          currentQ.options.push(optMatch[2].trim());
          continue;
        }

        // Standalone image for current question
        const img = node.querySelector('img');
        if (img && currentQ && !currentQ.image) {
          currentQ.image = img.src;
        }
      }

      if (currentQ) questions.push(currentQ);
      setParsing(false);
      return questions;
    } catch (err) {
      setError('Failed to parse questions document: ' + err.message);
      setParsing(false);
      return [];
    }
  }, []);

  const parseAnswersDoc = useCallback(async (file) => {
    setParsing(true);
    setError(null);
    try {
      const mammoth = await loadMammoth();
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const lines = result.value.split('\n').map(l => l.trim()).filter(Boolean);

      // Map: { questionNumber -> correctOptionIndex (0-based) }
      const answerMap = {};
      for (const line of lines) {
        // Formats: "1. B" or "1) B" or "1 - B" or "Q1: B"
        const match = line.match(/^(?:Q\.?\s*)?(\d+)[.):\-\s]\s*([A-Da-d])/i);
        if (match) {
          const num = parseInt(match[1]);
          const letter = match[2].toUpperCase();
          answerMap[num] = ['A','B','C','D'].indexOf(letter);
        }
      }

      setParsing(false);
      return answerMap;
    } catch (err) {
      setError('Failed to parse answers document: ' + err.message);
      setParsing(false);
      return {};
    }
  }, []);

  return { parseQuestionsDoc, parseAnswersDoc, parsing, error };
}

async function loadMammoth() {
  if (window.mammoth) return window.mammoth;
  // Dynamic import (npm installed)
  const m = await import('mammoth');
  return m.default || m;
}
