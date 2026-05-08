import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import styles from './FileUploadZone.module.css';
import clsx from 'clsx';

export default function FileUploadZone({
  label,
  description,
  icon = '📄',
  accept = { 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
  onFile,
  file,
  loading = false,
}) {
  const onDrop = useCallback((accepted) => {
    if (accepted[0]) onFile?.(accepted[0]);
  }, [onFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple: false,
    maxSize: 20 * 1024 * 1024, // 20 MB
  });

  return (
    <div
      {...getRootProps()}
      className={clsx(
        styles.zone,
        isDragActive && styles.dragging,
        file && styles.hasFile,
      )}
    >
      <input {...getInputProps()} />
      {loading ? (
        <div className={styles.loading}>
          <span className={styles.spinner} />
          <p>Parsing document…</p>
        </div>
      ) : file ? (
        <div className={styles.fileInfo}>
          <span className={styles.fileIcon}>✓</span>
          <div>
            <strong>{file.name}</strong>
            <p>{(file.size / 1024).toFixed(1)} KB — click to replace</p>
          </div>
        </div>
      ) : (
        <div className={styles.placeholder}>
          <span className={styles.icon}>{icon}</span>
          <strong>{label}</strong>
          <p>{description}</p>
          <span className={styles.hint}>Drag & drop or click to browse</span>
        </div>
      )}
    </div>
  );
}
