import React, { useEffect, useState } from "react";
import { SuccessPulse } from "@/components/feedback/AppLoader";

export const CompletedSign = ({ setIsUploading, setIsCompleted }) => {
  const [completeStatus, setCompleteStatus] = useState(false);

  useEffect(() => {
    setCompleteStatus(true);
    setTimeout(() => {
      setCompleteStatus(false);
      setIsUploading(false);
      setIsCompleted(false);
    }, 2000);
  }, []);

  return (
   <>
   { completeStatus && 
    <SuccessPulse />
  }
   </>
  );
};
