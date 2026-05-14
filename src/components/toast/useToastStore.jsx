import { AlertTriangle, CheckCircle2, CircleX, Info } from "lucide-react";

const toastStore = {
  success(desc, pos) {
    const MyToast = {
      title: "SUCCESS",
      description: desc,
      position: pos ? pos : "bottom-right",
      // backgroundColor: "#5cb85c",
      backgroundColor: "bg-green-500",
      icon: <CheckCircle2 size={22} />,
    };
    return MyToast;
  },
  error(desc, pos) {
    const MyToast = {
      title: "ERROR",
      description: desc,
      position: pos ? pos : "bottom-right",
      backgroundColor: "bg-red-500",
      // backgroundColor: "#d9534f",
      icon: <CircleX size={22} />,
    };
    return MyToast;
  },
  info(desc, pos) {
    const MyToast = {
      title: "INFO",
      description: desc,
      position: pos ? pos : "bottom-right",
      backgroundColor: "bg-sky-300",
      // backgroundColor: "#5bc0de",
      icon: <Info size={22} />,
    };
    return MyToast;
  },
  warning(desc, pos) {
    const MyToast = {
      title: "WARNING",
      description: desc,
      // backgroundColor: "#f0ad4e",
      backgroundColor: "bg-yellow-500",
      position: pos ? pos : "bottom-right",
      icon: <AlertTriangle size={22} />,
    };
    return MyToast;
  },
};

export default toastStore;
