import { useMediaQuery } from "react-responsive";

const useIsMobile = (maxWidth) => {
  const isMobile = useMediaQuery({ maxWidth: maxWidth || 250 });
  return isMobile;
};

export default useIsMobile;
