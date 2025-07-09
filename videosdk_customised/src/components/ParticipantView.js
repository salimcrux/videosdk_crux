import { CameraIcon } from "@heroicons/react/24/solid";
import { useParticipant, createCameraVideoTrack, usePubSub } from "@videosdk.live/react-sdk";
import ReactPlayer from "react-player";
import { CornerDisplayName } from "../utils/common";
import ImageCapturePreviewDialog from "./ImageCapturePreviewDialog";

import React, { useEffect, useMemo, useRef, useState, Fragment } from "react";
import { useMeetingAppContext } from "../context/MeetingAppContext";

import * as ReactDOM from "react-dom";
import useIsMobile from "../hooks/useIsMobile";
import useIsTab from "../hooks/useIsTab";
import { useMediaQuery } from "react-responsive";
import useWindowSize from "../hooks/useWindowSize";
import MicOffSmallIcon from "../icons/MicOffSmallIcon";
import SpeakerIcon from "../icons/SpeakerIcon";
import {
  getQualityScore,
  nameTructed,
  participantModes,
} from "../utils/common";
import { Popover, Transition } from "@headlessui/react";
import NetworkIcon from "../icons/NetworkIcon";
import { XMarkIcon } from "@heroicons/react/24/outline";
import useMediaStream from "../hooks/useMediaStream";

function ParticipantView({ participantId, showImageCapture, showResolution }) {
  const {
    displayName,
    webcamStream,
    micStream,
    webcamOn,
    micOn,
    isLocal,
    mode,
    metaData
  } = useParticipant(participantId);

  const { saveImgUrl } = useMeetingAppContext();
 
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

  const { maintainVideoAspectRatio, maintainLandscapeVideoAspectRatio, participantMode } =
    useMeetingAppContext();

  const micRef = useRef(null);
  const webcamRef = useRef(null);
  // const playerRef = useRef(null);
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

  useEffect(() => {    
    //console.log("Participantmode : "+participantModes.AGENT + "--" + participantMode);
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

  // const { getVideoTrack } = useMediaStream();
  // const {
  //   useVirtualBackground,
  //   setUseVirtualBackground,
  //   allowedVirtualBackground,
  //   selectedWebcamDevice
  // } = useMeetingAppContext();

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
  // return mode === "CONFERENCE" ? (
  return mode === "SEND_AND_RECV" ? (
    <div
      onMouseEnter={() => {
        setMouseOver(true);
      }}
      onMouseLeave={() => {
        setMouseOver(false);
      }}
      className={`h-full w-full  bg-gray-750 relative overflow-hidden rounded-lg ${
        maintainLandscapeVideoAspectRatio
          ? "video-contain"
          : portrait
          ? "video-contain"
          : "video-cover"
      }`}
    >
      <audio ref={micRef} autoPlay muted={isLocal} />

      {webcamOn ? (
        <ReactPlayer
          //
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

{/* {console.log("Client condition:", webcamOn, isLocal, participantMode === participantModes.AGENT, showResolution)} */}
{/* // FOR CLIENT */}
{/* {webcamOn && isLocal && participantMode === participantModes.CLIENT &&  ( */}
{webcamOn && isLocal && (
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
        onClick={async () => {       console.log("CLIENT");    
          const newResolution = participantResolution?.res === "sd" ? "hd" : "sd";
          const newResolutionValue = newResolution === "sd" 
            ? "h480p_w640p" 
            : "h720p_w1280p";
          
          publish(
            {
              resolution: newResolution,
              resolutionValue: newResolutionValue,

              // facingMode: "user",
            },
            {
              persist: true,
              // facingMode: "user",
            }
          );

          // let track;
          // if (allowedVirtualBackground) {
          //   console.log("yahiiiii hai");
          //   track = await getVideoTrack({
          //     // useVirtualBackground: useVirtualBackground,
          //       webcamId: selectedWebcamDevice?.id,
          //       useVirtualBackground
          //       // facingMode,
          //   });
          // } else {
          //   console.log("22222222222222");
            let track;
            track = await createCameraVideoTrack({
              // cameraId: selectedWebcamDevice.id,
              optimizationMode: "motion",
              encoderConfig: "h180p_w320p",
              // facingMode: "user",
              facingMode: "environment",
              multiStream: false,
            });
          // }
        }}
      > 
        {participantResolution?.res === "sd" ? "SD" : "HD"}
      </button>
    </div>    
  </div> 
)}

{/* // FOR AGENT */}
{/* {webcamOn && !isLocal && ( */}
{webcamOn && !isLocal && participantMode === participantModes.AGENT && ( 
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
        onClick={async () => {    console.log("AGENT");      
          const newResolution = participantResolution?.res === "sd" ? "hd" : "sd";
          const newResolutionValue = newResolution === "sd" 
            ? "h480p_w640p" 
            : "h720p_w1280p";
          
          publish(
            {
              resolution: newResolution,
              resolutionValue: newResolutionValue,
              // facingMode: "user",
            },
            {
              persist: true,
              // facingMode: "user",

            }
          );

          // let track;
          // if (allowedVirtualBackground) {
          //   console.log("yahiiiii hai");
          //   track = await getVideoTrack({
          //     useVirtualBackground: useVirtualBackground,
          //   });
          // } else {
            //console.log("222222222222222222222222222222222222"+participantMode);
            let track;
            track = await createCameraVideoTrack({
              // cameraId: selectedWebcamDevice.id,
              optimizationMode: "motion",
              encoderConfig: "h180p_w320p",
              // facingMode: "user",
              facingMode: "environment",
              multiStream: false,
            });
          // }
        }}
      >        
        {participantResolution?.res === "sd" ? "SD" : "HD"}
      </button>
    </div>    
  </div> 
)}

{/* Display image capture button in Agent Mode. */}
      {showImageCapture && !isLocal && webcamStream && saveImgUrl &&(
        <div
          className="absolute top-2 left-2 rounded-md flex items-center justify-center p-2 cursor-pointer"
          style={{
            backgroundColor: "#00000066",
          }}
          onClick={() => {  
            console.log("PID: "+participantId);          
            window.parent.image_capture_icon_click(participantId);
            // To run on localhost, uncomment the below line
            //window.parent.postMessage({ type: "image_capture_icon_click", clegId: participantId }, "*");
            const track = new MediaStream();
            track.addTrack(webcamStream.track);
            let imageCapture = new ImageCapture(track.getVideoTracks()[0]);
            imageCapture
              .grabFrame()
              .then((imageBitmap) => {
                setImage(imageBitmap);
                setShowImagePreview(true);
              })
              .catch((error) => console.log("image capture", error));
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
