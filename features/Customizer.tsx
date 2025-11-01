import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSnapshot } from "valtio";

import state from "../store";
import { reader } from "../utils/helpers";
import { EditorTabs, FilterTabs, DecalTypes } from "../utils/constants";
import { fadeAnimation, slideAnimation } from "../utils/motion";
import {
  AIPicker,
  ColorPicker,
  CustomButton,
  FilePicker,
  Tab,
} from "../components";

type DecalType = 'logo' | 'full';
type TabName = 'logoShirt' | 'stylishShirt';

interface ActiveFilterTab {
  logoShirt: boolean;
  stylishShirt: boolean;
}

const Customizer: React.FC = () => {
  const snap = useSnapshot(state);

  const [file, setFile] = useState<File | string>("");

  const [prompt, setPrompt] = useState("");
  const [generatingImg, setGeneratingImg] = useState(false);

  const [activeEditorTab, setActiveEditorTab] = useState("");
  const [activeFilterTab, setActiveFilterTab] = useState({
    logoShirt: true,
    stylishShirt: false,
  });

  // show tab content depending on the activeTab
  const generateTabContent = () => {
    switch (activeEditorTab) {
      case "colorpicker":
        return <ColorPicker />;
      case "filepicker":
        return <FilePicker file={file} setFile={setFile} readFile={readFile} />;
      case "aipicker":
        return (
          <AIPicker
            prompt={prompt}
            setPrompt={setPrompt}
            generatingImg={generatingImg}
            handleSubmit={handleSubmit}
          />
        );
      default:
        return null;
    }
  };

  const handleSubmit = async (type: DecalType) => {
    if (!prompt || prompt.trim().length === 0) {
      alert("Please enter a prompt to generate an image");
      return;
    }

    try {
      setGeneratingImg(true);

      const response = await fetch("/api/dalle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle API errors with user-friendly messages
        if (data.errorType === 'billing_limit') {
          alert(`🚫 ${data.error}\n\n💡 Tip: You can still use the File Picker to upload your own images!`);
          return;
        }
        throw new Error(data.error || `Server error: ${response.status}`);
      }

      if (data.success && data.photo) {
        handleDecals(type, `data:image/png;base64,${data.photo}`);
        
        // Show success message if the prompt was revised
        if (data.revised_prompt && data.revised_prompt !== prompt.trim()) {
          console.log(`OpenAI revised your prompt to: "${data.revised_prompt}"`);
        }
      } else {
        throw new Error("Failed to generate image. Please try again.");
      }

    } catch (error: any) {
      console.error('Image generation error:', error);
      
      // User-friendly error messages
      let errorMessage = "Something went wrong while generating the image.";
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
        errorMessage = "Network error. Please check your internet connection.";
      }
      
      alert(`Error: ${errorMessage}`);
    } finally {
      setGeneratingImg(false);
      setActiveEditorTab("");
    }
  };

  const handleDecals = (type: DecalType, result: string) => {
    const decalType = DecalTypes[type];

    (state as any)[decalType.stateProperty] = result;

    if (!activeFilterTab[decalType.filterTab as keyof ActiveFilterTab]) {
      handleActiveFilterTab(decalType.filterTab as TabName);
    }
  };

  const handleActiveFilterTab = (tabName: TabName) => {
    switch (tabName) {
      case "logoShirt":
        state.isLogoTexture = !activeFilterTab[tabName];
        break;
      case "stylishShirt":
        state.isFullTexture = !activeFilterTab[tabName];
        break;
      default:
        state.isLogoTexture = true;
        state.isFullTexture = false;
        break;
    }

    // after setting the state, activeFilterTab is updated

    setActiveFilterTab((prevState) => {
      return {
        ...prevState,
        [tabName]: !prevState[tabName],
      };
    });
  };

  const readFile = (type: DecalType) => {
    if (typeof file === 'string') return;
    
    // Check if we have the file in our uploaded files with pre-generated dataUrl
    if (snap.selectedFileIndex !== null && snap.uploadedFiles[snap.selectedFileIndex]) {
      const selectedFileData = snap.uploadedFiles[snap.selectedFileIndex];
      handleDecals(type, selectedFileData.dataUrl);
      setActiveEditorTab("");
    } else {
      // Fallback to original method for files not from our multi-file picker
      reader(file).then((result) => {
        if (typeof result === 'string') {
          handleDecals(type, result);
        }
        setActiveEditorTab("");
      });
    }
  };

  return (
    <AnimatePresence>
      {!snap.intro && (
        <>
          <motion.div
            key="custom"
            className="absolute top-0 left-0 z-10"
            {...slideAnimation("left")}
          >
            <div className="flex items-center min-h-screen">
              <div className="editortabs-container tabs">
                {EditorTabs.map((tab) => (
                  <Tab
                    key={tab.name}
                    tab={tab}
                    isFilterTab={false}
                    isActiveTab={activeEditorTab === tab.name}
                    handleClick={() => setActiveEditorTab(tab.name)}
                  />
                ))}

                {generateTabContent()}
              </div>
            </div>
          </motion.div>

          <motion.div
            className="absolute z-10 top-5 right-5"
            {...fadeAnimation}
          >
            <CustomButton
              type="filled"
              title="Go Back"
              handleClick={() => (state.intro = true)}
              customStyles="w-fit px-4 py-2.5 font-bold text-sm"
            />
          </motion.div>

          <motion.div
            className="filtertabs-container"
            {...slideAnimation("up")}
          >
            {FilterTabs.map((tab) => (
              <Tab
                key={tab.name}
                tab={tab}
                isFilterTab
                isActiveTab={activeFilterTab[tab.name as keyof ActiveFilterTab]}
                handleClick={() => handleActiveFilterTab(tab.name as TabName)}
              />
            ))}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Customizer;
