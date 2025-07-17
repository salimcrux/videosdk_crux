import { createCameraVideoTrack,createMicrophoneAudioTrack } from "@videosdk.live/react-sdk";
import { useMeetingAppContext } from "../context/MeetingAppContext";
import { resolutions } from "../utils/common";
// import { useEffect } from "react";
// import getConfig from "../config";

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
    //setVbgUrl,
    BgUrl,
  } = useMeetingAppContext();

  // console.log(window.APP_CONFIG);
  // console.log("BgUrl: "+BgUrl);
  // console.log("BgUrlNew: "+getConfig().apiBaseUrl);
  // console.log("vbgUrl: "+vbgUrl);

  const getVideoTrack = async ({ webcamId, useVirtualBackground, encoderConfig }) => {

    const track = await createCameraVideoTrack({
      cameraId: webcamId ? webcamId : selectedWebcamDevice.id,
      multiStream: false,
      encoderConfig: encoderConfig 
    });
    
    if (allowedVirtualBackground) {
      if (useVirtualBackground) {        
        if (!videoProcessor.ready) {
          await videoProcessor.init();
        }
        // console.log('VImage: '+vbgUrl); 
        // console.log('VImage1: '+vbgUrl1); 
        try {
          const processedStream = await videoProcessor.start(track, {
            type: "image",  
            //If sent from querystring.          
            // imageUrl:BgUrl,
            //If sent from build/index.php
            imageUrl:vbgUrl,

            // imageUrl:getConfig().apiBaseUrl,                                    
            // imageUrl: (vbgUrl)?vbgUrl:"http://localhost:3000/videosdk_crux/imgs/IPRU_AGENT_BG_1.jpeg",
          });
          console.log("ayy processed",processedStream)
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

  const getAudioTrack = async ({micId}) => {
    try{
      const track = await createMicrophoneAudioTrack({
        microphoneId: micId
      });
      return track;
    } catch(error) {
      return null;
    }
  };

  return { getVideoTrack,getAudioTrack };
};

export default useMediaStream;
