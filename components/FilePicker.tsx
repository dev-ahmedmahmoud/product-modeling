import { useEffect } from 'react';
import { useSnapshot } from 'valtio';
import CustomButton from './CustomButton';
import state from '../store';

interface FilePickerProps {
  file: File | string;
  setFile: (file: File) => void;
  readFile: (type: 'logo' | 'full') => void;
}

const FilePicker: React.FC<FilePickerProps> = ({ file, setFile, readFile }) => {
  const snap = useSnapshot(state);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length > 0) {
      // Convert files to data URLs and store them
      const filePromises = selectedFiles.map((file) => {
        return new Promise<{ name: string; dataUrl: string; file: File }>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            resolve({
              name: file.name,
              dataUrl: e.target?.result as string,
              file: file
            });
          };
          reader.readAsDataURL(file);
        });
      });
      
      const fileData = await Promise.all(filePromises);
      state.uploadedFiles = [...state.uploadedFiles, ...fileData];
    }
  };

  const handleThumbnailClick = (index: number) => {
    state.selectedFileIndex = index;
    setFile(snap.uploadedFiles[index].file);
  };

  const removeFile = (index: number) => {
    const newFiles = snap.uploadedFiles.filter((_, i) => i !== index);
    state.uploadedFiles = newFiles;
    
    // Adjust selected index if necessary
    if (snap.selectedFileIndex === index) {
      state.selectedFileIndex = null;
    } else if (snap.selectedFileIndex !== null && snap.selectedFileIndex > index) {
      state.selectedFileIndex = snap.selectedFileIndex - 1;
    }
  };

  return (
    <div className="filepicker-container">
      <div className="flex-1 flex flex-col">
        <input 
          id="file-upload"
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileUpload}
        />
        <label htmlFor="file-upload" className="filepicker-label">
          Upload Images
        </label>

        {/* Thumbnail grid */}
        {snap.uploadedFiles.length > 0 && (
          <div className="mt-4">
            <p className="text-gray-600 text-sm mb-2">
              Select an image ({snap.uploadedFiles.length} uploaded):
            </p>
            <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
              {snap.uploadedFiles.map((fileData, index) => (
                <div
                  key={index}
                  className={`relative cursor-pointer rounded-md overflow-hidden border-2 transition-all ${
                    snap.selectedFileIndex === index
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleThumbnailClick(index)}
                >
                  <img
                    src={fileData.dataUrl}
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-16 object-cover"
                  />
                  <button
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                  >
                    ×
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate">
                    {fileData.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-2 text-gray-500 text-xs">
          {snap.uploadedFiles.length === 0 
            ? "No images uploaded" 
            : snap.selectedFileIndex !== null 
            ? `Selected: ${snap.uploadedFiles[snap.selectedFileIndex].name}`
            : "Click on an image to select it"
          }
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <CustomButton 
          type="outline"
          title="Logo"
          handleClick={() => snap.selectedFileIndex !== null && readFile('logo')}
          customStyles={`text-xs ${snap.selectedFileIndex === null ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
        <CustomButton 
          type="filled"
          title="Full"
          handleClick={() => snap.selectedFileIndex !== null && readFile('full')}
          customStyles={`text-xs ${snap.selectedFileIndex === null ? 'opacity-50 cursor-not-allowed' : ''}`}
        />
      </div>
    </div>
  )
}

export default FilePicker