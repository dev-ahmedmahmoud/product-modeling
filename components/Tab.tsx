import { useSnapshot } from 'valtio'
import { StaticImageData } from 'next/image';

import state from '../store';

interface TabType {
  name: string;
  icon: StaticImageData | string;
}

interface TabProps {
  tab: TabType;
  isFilterTab: boolean;
  isActiveTab: boolean;
  handleClick: () => void;
}

const Tab: React.FC<TabProps> = ({ tab, isFilterTab, isActiveTab, handleClick }) => {
  const snap = useSnapshot(state);

  const activeStyles = isFilterTab && isActiveTab 
    ? { backgroundColor: snap.color, opacity: 0.5 }
    : { backgroundColor: "transparent", opacity: 1 }

  return (
    <div
      key={tab.name}
      className={`tab-btn ${isFilterTab ? 'rounded-full glassmorphism' : 'rounded-4'}`}
      onClick={handleClick}
      style={activeStyles}
    >
      <img 
        src={typeof tab.icon === 'string' ? tab.icon : tab.icon.src}
        alt={tab.name}
        className={`${isFilterTab ? 'w-2/3 h-2/3' : 'w-11/12 h-11/12 object-contain'}`}
      />
    </div>
  )
}

export default Tab