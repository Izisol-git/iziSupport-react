import { useEffect, useState } from "react";

const useFont = () => {
  const [font, setFont] = useState("sans-serif");

  useEffect(() => {
    const savedFont = localStorage.getItem("appFont");
    if (savedFont) {
      setFont(savedFont);
      document.documentElement.style.setProperty("--app-font", savedFont);
    }
  }, []);

  const changeFont = (newFont: string) => {
    setFont(newFont);
    localStorage.setItem("appFont", newFont);
    document.documentElement.style.setProperty("--app-font", newFont);
  };

  return { font, changeFont };
};

export default useFont;
