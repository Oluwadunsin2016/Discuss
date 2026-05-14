import React, { useEffect, useState } from "react";
import { UploadProgress } from "@/components/feedback/AppLoader";

const CircularProgressBar = ({ setIsCompleted, isuploading }) => {
  const [percentage, setPercentage] = useState(0);

  useEffect(() => {
    if (isuploading) {
      if (percentage < 100) {
        setTimeout(() => {
          setPercentage(percentage + 1);
        }, 20);
      } else if (percentage === 100) {
        setIsCompleted(true);
      }
    }
  }, [percentage, isuploading]);

  return (
    <UploadProgress value={percentage} />
  );
};

export default CircularProgressBar;
