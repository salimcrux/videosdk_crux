import { createCameraVideoTrack } from "@videosdk.live/react-sdk";
import { useMeetingAppContext } from "../context/MeetingAppContext";

// const [vbgUrl1, setVbgUrl1] = useState(null);

// useEffect(() => {      
//   const childResponse = (event) => {        
//     if(event?.data) {
//         if(event.data.type === "virtualBG") {
//           setVbgUrl1(event.data.data.vbgUrl1);              
//         }                           
//     }        
//   };      
//   window.addEventListener('message', childResponse);     
//   return () => { 
//     window.removeEventListener('message', childResponse);
//   }
// }, []);

const useMediaStream = () => {
  const {
    selectedWebcamDevice,
    selectedMicDevice,
    videoProcessor,
    allowedVirtualBackground,
    vbgUrl,
    setVbgUrl,
  } = useMeetingAppContext();
  
  const getVideoTrack = async ({ webcamId, useVirtualBackground }) => {

    const track = await createCameraVideoTrack({
      cameraId: webcamId ? webcamId : selectedWebcamDevice.id,
      multiStream: false,
    });
    if (allowedVirtualBackground) {
      if (useVirtualBackground) {        
        if (!videoProcessor.ready) {
          await videoProcessor.init();
        }
        console.log('VImage: '+vbgUrl); 
        // console.log('VImage1: '+vbgUrl1); 
        try {
          const processedStream = await videoProcessor.start(track, {
            type: "image",
            // imageUrl: (vbgUrl)?vbgUrl:"https://cdn.videosdk.live/virtual-background/wall-with-pot.jpeg",
            imageUrl: vbgUrl
          });

          // const processedStream = await videoProcessor.start(track, {
          //   type: "image",
          //   // imageUrl: (vbgUrl)?vbgUrl:"http://localhost:3000/videosdk_crux/imgs/IPRU_AGENT_BG_1.jpeg",
          //   imageUrl: (vbgUrl)?vbgUrl:"https://cif.cruxvoice.in/webphone/images/IPRU_AGENT_BG_1.jpg",
          // });
          return processedStream;
        } catch (error) {
          console.log(error);
        }
      } else {
        if (videoProcessor.processorRunning) {
          videoProcessor.stop();
        }
      }
    }

    return track;
  };

  return { getVideoTrack };
};

export default useMediaStream;
