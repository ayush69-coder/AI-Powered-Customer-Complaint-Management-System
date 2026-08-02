import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Image, Mail, X } from 'lucide-react';

function FileUploader({ onFileSelect, selectedFile, onClear, isProcessing }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onFileSelect(acceptedFiles[0]);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg', '.tiff', '.bmp'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    disabled: isProcessing,
  });

  const getFileIcon = (file) => {
    if (file.type === 'application/pdf') return <FileText size={24} />;
    if (file.type.startsWith('image/')) return <Image size={24} />;
    return <Mail size={24} />;
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  if (selectedFile) {
    return (
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
              {getFileIcon(selectedFile)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {selectedFile.name}
              </p>
              <p className="text-xs text-gray-500">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          {!isProcessing && (
            <button
              onClick={onClear}
              className="p-1 text-gray-400 hover:text-red-500 rounded"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`card border-2 border-dashed cursor-pointer transition-colors ${
        isDragActive
          ? 'border-primary-500 bg-primary-50'
          : 'border-gray-300 hover:border-primary-400'
      }`}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center py-8">
        <div className="p-3 bg-primary-50 rounded-full mb-4">
          <Upload className="text-primary-600" size={28} />
        </div>
        {isDragActive ? (
          <p className="text-primary-600 font-medium">Drop file here...</p>
        ) : (
          <>
            <p className="text-gray-700 font-medium mb-1">
              Drag & drop complaint file here
            </p>
            <p className="text-sm text-gray-500 mb-3">
              or click to browse files
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <FileText size={14} /> PDF
              </span>
              <span className="flex items-center gap-1">
                <Image size={14} /> Images
              </span>
              <span className="flex items-center gap-1">
                <Mail size={14} /> Email
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default FileUploader;
