import { CameraIcon } from "@heroicons/react/24/solid";
import { useParticipant, usePubSub } from "@videosdk.live/react-sdk";
import ReactPlayer from "react-player";
import { CornerDisplayName, resolutions } from "../utils/common";
import ImageCapturePreviewDialog from "./ImageCapturePreviewDialog";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMeetingAppContext } from "../context/MeetingAppContext";

import {
  participantModes,
} from "../utils/common";
import MicOnIcon from "../icons/ParticipantTabPanel/MicOnIcon";
import VideoCamOnIcon from "../icons/ParticipantTabPanel/VideoCamOnIcon";
import MicOffIcon from "../icons/ParticipantTabPanel/MicOffIcon";
import VideoCamOffIcon from "../icons/ParticipantTabPanel/VideoCamOffIcon";
import { toast } from "react-toastify";


function ParticipantView({ participantId, showImageCapture, showResolution, captureImage  }) {
  const {
    displayName,
    webcamStream,
    micStream,
    webcamOn,
    micOn,
    isLocal,
    mode,
    metaData,
    isActiveSpeaker,
    disableWebcam,
    enableWebcam,
    disableMic,
    enableMic
  } = useParticipant(participantId);

  const { camAllowed,micAllowed,canToggleRemoteMic,canToggleRemoteCam,canChangeSelfResolution,canChangeRemoteResolution,saveImgUrl,maintainVideoAspectRatio, maintainLandscapeVideoAspectRatio, participantMode} = useMeetingAppContext();
  const [participantResolution, setParticipantResolution] = useState(null);

  const { publish } = usePubSub(`CHANGE_RESOLUTION_${participantId}`, {

    onMessageReceived: async ({ message }) => {
      setParticipantResolution({
        res: message.resolution,
      });
    },
    onOldMessagesReceived: async (messages) => {
      const newResolution = messages.map(({ message }) => {
        return { ...message };
      });
      newResolution.forEach((res) => {
        if (res.resolution) {
          setParticipantResolution({
            res: res.resolution,
          });
        }
      });
    },
  });

  // ------ Video -------------------------
  const videoRef = useRef(null); // Video
  const playerRef = useRef(null); // Video
  const getVideoElement = () => {
    if (!playerRef.current) return null;

    const internalPlayer = playerRef.current.getInternalPlayer();

    return internalPlayer; // this is <video>
  };
  const captureImageFromVideo = () => {
    const video = getVideoElement();

    if (!video) {
      console.log("Video not ready");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = canvas.toDataURL("image/png");

    setImage(imageData);
    setShowImagePreview(true);
  };
  // --------------------------------------

  const micRef = useRef(null);
  const webcamRef = useRef(null);
  const [mouseOver, setMouseOver] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [image, setImage] = useState(null);
  const [portrait, setPortrait] = useState(false);

  const checkAndUpdatePortrait = () => {
    if (webcamStream && maintainVideoAspectRatio) {
      const { height, width } = webcamStream.track.getSettings();
      if (height > width && !portrait) {
        setPortrait(true);
      } else if (height < width && portrait) {
        setPortrait(false);
      }
    } else {
      setPortrait(false);
    }
  };

  const toggleClientWebcam = () => {
    if(webcamOn){
      disableWebcam()
    }else{
      enableWebcam()
    }
  }

  const toggleClientMic = () => {
    micOn ? disableMic() : enableMic()
  }

  const { selectedSpeaker } = useMeetingAppContext();

  useEffect(() => {
    const isFirefox =
      navigator.userAgent.toLowerCase().indexOf("firefox") > -1;
    if (micRef.current) {
      try {
        if (!isFirefox) {
          micRef.current.setSinkId(selectedSpeaker.id);
        }
      } catch (err) {
        console.log("Setting speaker device failed", err);
      }
    }
  }, [selectedSpeaker]);

  useEffect(() => {
    if (micRef.current) {
      if (micOn && micStream) {
        const mediaStream = new MediaStream();
        mediaStream.addTrack(micStream.track);
        micRef.current.srcObject = mediaStream;
        micRef.current
          .play()
          .catch((error) =>
            console.error("videoElem.current.play() failed", error)
          );
      } else {
        micRef.current.srcObject = null;
      }
    }
  }, [micStream, micOn]);
  const webcamMediaStream = useMemo(() => {
    if (webcamOn && webcamStream) {
      const mediaStream = new MediaStream();
      mediaStream.addTrack(webcamStream.track);
      return mediaStream;
    }
  }, [webcamStream, webcamOn]);

  useEffect(() => {
    if (webcamRef.current && webcamMediaStream) {
      webcamRef.current.srcObject = webcamMediaStream;
      webcamRef.current
        .play()
        .catch((error) =>
          console.error("videoElem.current.play() failed", error)
        );
    }
  }, [webcamRef.current, webcamMediaStream]);

  return mode === "SEND_AND_RECV" ? (
  // return (mode === "SEND_AND_RECV" && participantMode !== participantModes.STEALTH) ? (
    <div
      onMouseEnter={() => {
        setMouseOver(true);
      }}
      onMouseLeave={() => {
        setMouseOver(false);
      }}
      className={`h-full w-full  bg-gray-750 relative overflow-hidden rounded-lg ${maintainLandscapeVideoAspectRatio
          ? "video-contain"
          : portrait
            ? "video-contain"
            : "video-cover"
        }`}
    >
      <audio ref={micRef} autoPlay muted={isLocal} />

      {webcamOn ? (
        <ReactPlayer
          ref={playerRef} // Video
          // config={
          //   metaData.mode === participantModes.CLIENT ? {
          //     file: {
          //       attributes: {
          //         // id: "vtest",
          //         id: `video-${participantId}`,
          //       },
          //     },
          //   } : undefined
          // }
          playsinline // very very imp prop
          playIcon={<></>}
          //
          pip={false}
          light={false}
          controls={false}
          muted={true}
          playing={true}
          //
          url={webcamMediaStream}
          //
          height={"100%"}
          width={"100%"}
          onError={(err) => {
            console.log(err, "participant video error");
          }}
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center">
          <div
            className={`z-10 flex items-center justify-center rounded-full bg-gray-800 2xl:h-[92px] h-[52px] 2xl:w-[92px] w-[52px]`}
          >
            <p className="text-2xl text-white">
              {String(displayName).charAt(0).toUpperCase()}
            </p>
          </div>
        </div>
      )}

    
      {/* {!isLocal && ( */}
      {!isLocal && (participantMode === participantModes.AGENT) && canToggleRemoteMic && (
        <div className="absolute bottom-1 right-11">
          <button
            className={`
          absolute bottom-1 right-0 
          flex items-center justify-center 
          text-xs font-medium 
          rounded-sm 
          text-white 
          bg-gray-750 
          border 
          w-7 h-5 
          min-w-[28px] 
          min-h-[20px] 
          max-w-[28px] 
          max-h-[20px] 
          "border-gray-100"
          `}
          // onClick={participantMode === participantModes.AGENT ? toggleClientMic : undefined}
          onClick={(e) => {
            e.stopPropagation();
            if (participantMode === participantModes.AGENT) {
              toggleClientMic();
            }
          }}
          >
          {micOn ? <MicOnIcon ClientHandle="true" fillcolor="#008000"/> : <MicOffIcon ClientHandle="true" fillcolor="white" />}
          </button>
        </div>)}
                
        {/* {!isLocal && (participantMode === participantModes.AGENT) && camAllowed && canToggleRemoteCam && ( */}
        {!isLocal && (participantMode === participantModes.AGENT) && canToggleRemoteCam && (
        <div className="absolute bottom-1 right-1">
          <button
            className={`
          absolute bottom-1 right-1 
          flex items-center justify-center 
          text-xs font-medium 
          rounded-sm 
          text-white 
          bg-gray-750 
          border 
          w-7 h-5 
          min-w-[28px] 
          min-h-[20px] 
          max-w-[28px] 
          max-h-[20px] 
          "border-gray-100"
          `}
          onClick={async(e) => {
            e.stopPropagation();
            if(participantMode === participantModes.AGENT){  
              if (!webcamOn) {
                toast(`Webcam request sent to client.`, {
                  position: "top-left",
                  autoClose: 4000,
                  hideProgressBar: true,
                  closeButton: false,
                  pauseOnHover: true,
                  draggable: true,
                  progress: undefined,
                  theme: "light",
                });
              }    
              toggleClientWebcam()
            }
          }}
          >
          {webcamOn ? <VideoCamOnIcon ClientHandle="true" fillcolor="#FE7A2B"/> : <VideoCamOffIcon ClientHandle="true" fillcolor="white" />}
          </button>
        </div>)}        

      {webcamOn && isLocal && canChangeSelfResolution && (
        <div className="absolute top-1 right-11">
          <div>
            <button
              className={`
          absolute top-1 right-0 
          flex items-center justify-center 
          text-xs font-medium 
          rounded-sm 
          text-white 
          bg-gray-750 
          border 
          w-7 h-5 
          min-w-[28px] 
          min-h-[20px] 
          max-w-[28px] 
          max-h-[20px] 
          ${participantResolution?.res === "sd"
                  ? "bg-purple-350 border-purple-350"
                  : "border-gray-100"
                }`}
              onClick={async (e) => {
                e.stopPropagation();
                const newResolution = participantResolution?.res === "sd" ? "hd" : "sd";
                const newResolutionValue = participantResolution?.res === "sd"
                  ? resolutions.hd
                  : resolutions.sd;
                try {
                  await publish(
                  {
                    resolution: newResolution,
                    resolutionValue: newResolutionValue,
                  },
                  {
                    persist: true,
                  }
                );
                } catch (error) {
                  
                }

              }}
            >
              {participantResolution?.res === "sd" ? "SD" : "HD"}
            </button>
          </div>
        </div>
      )}
  
      {webcamOn && !isLocal && participantMode === participantModes.AGENT && canChangeRemoteResolution && (
        <div className="absolute top-1 right-11">
          <div>
            <button
              className={`
          absolute top-1 right-0 
          flex items-center justify-center 
          text-xs font-medium 
          rounded-sm 
          text-white 
          bg-gray-750 
          border 
          w-7 h-5 
          min-w-[28px] 
          min-h-[20px] 
          max-w-[28px] 
          max-h-[20px] 
          ${participantResolution?.res === "sd"
                  ? "bg-purple-350 border-purple-350"
                  : "border-gray-100"
                }`}
              onClick={async (e) => {
                e.stopPropagation();
                const newResolution = participantResolution?.res === "sd" ? "hd" : "sd";
                const newResolutionValue = participantResolution?.res === "sd"
                  ? resolutions.hd
                  : resolutions.sd;
                try {
                  await publish(
                  {
                    resolution: newResolution,
                    resolutionValue: newResolutionValue,
                  },
                  {
                    persist: true,
                  }
                );
                } catch (error) {
                  
                }

              }}
            >
              {participantResolution?.res === "sd" ? "SD" : "HD"}
            </button>
          </div>
        </div>
      )}      
      {/* Display image capture button in Agent Mode. */}
      {showImageCapture && !isLocal && webcamStream && saveImgUrl && (
        <div
          className="absolute top-2 left-2 rounded-md flex items-center justify-center p-2 cursor-pointer"
          style={{
            backgroundColor: "#00000066",
          }}
          onClick={async (e) => {
            e.stopPropagation();    
            captureImageFromVideo();        
            //console.log("PID: " + participantId);
            // if (typeof window.parent.image_capture_icon_click === 'function') {
            //     window.parent.image_capture_icon_click(participantId);
            // }            
            // To run on localhost, uncomment the below line
            window.parent.postMessage({ type: "image_capture_icon_click", clegId: participantId }, "*");
            
            // Using imageCapture ---------------------------
            // const track = new MediaStream();
            // track.addTrack(webcamStream.track);
            // let imageCapture = new ImageCapture(track.getVideoTracks()[0]);
            
            // const videoTrack = webcamStream.track;
            // const imageCapture = new ImageCapture(videoTrack); 
            
            // imageCapture
            //   .grabFrame()              
            //   .then((imageBitmap) => {
            //     setImage(imageBitmap);
            //     setShowImagePreview(true);
            //     checkAndUpdatePortrait();
            //   })
            //   .catch((error) => console.log("image capture", error));
            // -------------------------------------------------

            // USING Vtest ID-----------------------------------
            // // const video = document.getElementById("vtest");
            // const video = document.getElementById(`video-${participantId}`);
            // // const video = document.querySelector(`#video-${participantId} video`);
            // const canvas = document.createElement("canvas");
            // canvas.width = video.videoWidth;
            // canvas.height = video.videoHeight;

            // const ctx = canvas.getContext("2d");

            // // draw current frame
            // ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // // convert to image
            // const imgN = canvas.toDataURL("image/png");
            // setImage(imgN);
            // setShowImagePreview(true);
            //---------------------------------------------------------
          }}
        >
          <CameraIcon className="w-6 h-6 text-white" />
        </div>
      )}  

      {showImagePreview && (
        <ImageCapturePreviewDialog
          image={image}
          open={showImagePreview}
          setOpen={setShowImagePreview}
          metaData={metaData}
          participantId={participantId}
          portrait={portrait} // New
        />
      )}
      <CornerDisplayName
        {...{
          isLocal,
          displayName,
          micOn,
          webcamOn,
          isPresenting: false,
          participantId,
          mouseOver,
          isActiveSpeaker
        }}
      />
    </div>
  ) : null;
}

export const MemoizedParticipant = React.memo(
  ParticipantView,
  (prevProps, nextProps) => {
    return (
      prevProps.participantId === nextProps.participantId &&
      prevProps.showImageCapture === nextProps.showImageCapture
    );
  }
);
