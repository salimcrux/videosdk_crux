import React, { useEffect, useMemo, useRef, useState } from "react";
import { MeetingDetailsScreen } from "../MeetingDetailsScreen";
import { createMeeting, getToken, validateMeeting } from "../../api";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import SettingDialogueBox from "../SettingDialogueBox";
import ConfirmBox from "../ConfirmBox";
import useIsMobile from "../../hooks/useIsMobile";
import { createPopper } from "@popperjs/core";
import WebcamOffIcon from "../../icons/WebcamOffIcon";
import WebcamOnIcon from "../../icons/Bottombar/WebcamOnIcon";
import MicOffIcon from "../../icons/MicOffIcon";
import MicOnIcon from "../../icons/Bottombar/MicOnIcon";
import { toast } from "react-toastify";
import { participantModes, resolutions } from "../../utils/common";
import { createCameraVideoTrack, useMeeting } from "@videosdk.live/react-sdk";  // Salim
import { useMeetingAppContext } from "../../context/MeetingAppContext";
import useMediaStream from "../../hooks/useMediaStream";
import { Constants, useMediaDevice } from "@videosdk.live/react-sdk";
import MessageBox from  "../MessageBox";

export function JoiningScreen({
  participantName,
  meetingId, // Salim
  participantId,
  clegId,
  setParticipantName,
  setMeetingId,
  setToken,
  onClickStartMeeting,
  micEnabled,
  outputmicEnabled,
  webcamEnabled,
  setWebcamOn,
  setMicOn,
  setOutputMicOn,
  customAudioStream,
  customVideoStream,
  setCustomAudioStream,
  setCustomVideoStream,
  meetingTitle
}) {

  const {
    selectedWebcamDevice,
    selectedMicDevice,
    setSelectedMicDevice,
    setSelectedWebcamDevice,
    setSelectedSpeaker,
    isCameraPermissionAllowed,
    isMicrophonePermissionAllowed,
    setIsCameraPermissionAllowed,
    setIsMicrophonePermissionAllowed,
    participantMode,
    camAllowed,
    micAllowed,
    camMandatory,
    micMandatory,
    useVirtualBackground,
    allowedVirtualBackground,
  } = useMeetingAppContext();

  const [setting, setSetting] = useState("video");
  const [{ webcams, mics, speakers }, setDevices] = useState({
    devices: [],
    webcams: [],
    mics: [],
    speakers: [],
  });

  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  const { getVideoTrack, getAudioTrack } = useMediaStream();
  const {
    checkPermissions,
    getCameras,
    getMicrophones,
    requestPermission,
    getPlaybackDevices,
  } = useMediaDevice({ onDeviceChanged });

  const [videoTrack, setVideoTrack] = useState(null);

  // const [testUrl, settestUrl] = useMeetingAppContext();

  const [dlgMuted, setDlgMuted] = useState(false);
  const [dlgDevices, setDlgDevices] = useState(false);

  const videoPlayerRef = useRef();
  const popupVideoPlayerRef = useRef();
  const popupAudioPlayerRef = useRef();

  const videoTrackRef = useRef();
  const audioTrackRef = useRef();
  const audioAnalyserIntervalRef = useRef();
  const permissonAvaialble = useRef();
  const webcamRef = useRef();
  const micRef = useRef();

  const [didDeviceChange, setDidDeviceChange] = useState(false);

  const [audioTrack, setAudioTrack] = useState(null);

  const isMobile = useIsMobile();

  useEffect(() => {
    webcamRef.current = webcamEnabled;
  }, [webcamEnabled]);

  useEffect(() => {
    micRef.current = micEnabled;
  }, [micEnabled]);

  useEffect(() => {
    permissonAvaialble.current = {
      isCameraPermissionAllowed,
      isMicrophonePermissionAllowed,
    };
  }, [isCameraPermissionAllowed, isMicrophonePermissionAllowed]);

  useEffect(() => {
    if (micEnabled) {
      audioTrackRef.current = audioTrack;
      startMuteListener();
    }
  }, [micEnabled, audioTrack]);

  useEffect(() => {
    if (webcamEnabled) {

      // Close the existing video track if there's a new one
      if (videoTrackRef.current && videoTrackRef.current !== videoTrack) {
        videoTrackRef.current.stop(); // Stop the existing video track
      }

      videoTrackRef.current = videoTrack;

      var isPlaying =
        videoPlayerRef.current.currentTime > 0 &&
        !videoPlayerRef.current.paused &&
        !videoPlayerRef.current.ended &&
        videoPlayerRef.current.readyState >
        videoPlayerRef.current.HAVE_CURRENT_DATA;

      if (videoTrack) {
        const videoSrcObject = new MediaStream([videoTrack]);

        if (videoPlayerRef.current) {
          videoPlayerRef.current.srcObject = videoSrcObject;
          if (videoPlayerRef.current.pause && !isPlaying) {
            videoPlayerRef.current
              .play()
              .catch((error) => console.log("error", error));
          }
        }
      } else {
        if (videoPlayerRef.current) {
          videoPlayerRef.current.srcObject = null;
        }
      }
    }
  }, [webcamEnabled, videoTrack]);

  useEffect(() => {
    getCameraDevices();
  }, [isCameraPermissionAllowed]);

  useEffect(() => {
    getAudioDevices();
  }, [isMicrophonePermissionAllowed]);

  useEffect(() => {
    checkMediaPermission(camMandatory, micMandatory, camAllowed, micAllowed);
    return () => { };
  }, [camMandatory, micMandatory, camAllowed, micAllowed]);

  // const webcamOn = useMemo(() => !!videoTrack, [videoTrack]);
  // const micOn = useMemo(() => !!audioTrack, [audioTrack]);
  // console.log("camMandatory Out: "+camMandatory);
  // console.log("micMandatory: "+micMandatory);
  const isFirefox = navigator.userAgent.toLowerCase().indexOf("firefox") > -1;
  async function requestAudioVideoPermission(mediaType) {
    try {
      const permission = await requestPermission(mediaType);

      // For Video
      if (isFirefox) {
        const isVideoAllowed = permission.get("video");
        setIsCameraPermissionAllowed(isVideoAllowed);
        if (isVideoAllowed) {
          setWebcamOn(true);
          await getDefaultMediaTracks({ mic: false, webcam: true });
        }
      }

      // For Audio
      if (isFirefox) {
        const isAudioAllowed = permission.get("audio");
        setIsMicrophonePermissionAllowed(isAudioAllowed);
        if (isAudioAllowed) {
          setMicOn(true);
          await getDefaultMediaTracks({ mic: true, webcam: false });
        }
      }

      if (mediaType === Constants.permission.AUDIO) {
        const isAudioAllowed = permission.get(Constants.permission.AUDIO);
        setIsMicrophonePermissionAllowed(isAudioAllowed);
        if (isAudioAllowed) {
          setMicOn(true);
          await getDefaultMediaTracks({ mic: true, webcam: false });
        }
      }

      if (mediaType === Constants.permission.VIDEO) {
        const isVideoAllowed = permission.get(Constants.permission.VIDEO);
        setIsCameraPermissionAllowed(isVideoAllowed);
        if (isVideoAllowed) {
          setWebcamOn(true);
          await getDefaultMediaTracks({ mic: false, webcam: true });
        }
      }
    } catch (ex) {
      console.log("Error in requestPermission", ex);
    }
  }

  function onDeviceChanged() {
    setDidDeviceChange(true);
    getCameraDevices();
    getAudioDevices();
    getDefaultMediaTracks({ mic: micRef.current, webcam: webcamRef.current });
  }

  const checkMediaPermission = async (camMandatory, micMandatory, camAllowed, micAllowed) => {
    try {
      const checkAudioVideoPermission = await checkPermissions();
      const cameraPermissionAllowed = checkAudioVideoPermission.get(
        Constants.permission.VIDEO
      );
      const microphonePermissionAllowed = checkAudioVideoPermission.get(
        Constants.permission.AUDIO
      );

      setIsCameraPermissionAllowed(cameraPermissionAllowed);
      setIsMicrophonePermissionAllowed(microphonePermissionAllowed);

      if (microphonePermissionAllowed) {
        setMicOn(true);
        getDefaultMediaTracks({ mic: true, webcam: false });
      } else {
        // console.log("micMandatory IN :" +micMandatory);
        if((micAllowed && micMandatory)) {
          await requestAudioVideoPermission(Constants.permission.AUDIO);
        }
      }
      if (cameraPermissionAllowed) {
        // setWebcamOn(true);
        getDefaultMediaTracks({ mic: false, webcam: true });
      } else {
        // console.log("camMandatory IN :" +camMandatory);        
        if(camAllowed && camMandatory) {
          await requestAudioVideoPermission(Constants.permission.VIDEO);
         }
      }
    } catch (error) {
      // For firefox, it will request audio and video simultaneously.
      await requestAudioVideoPermission();
      console.log(error);
    }
  };

  const getCameraDevices = async () => {
    try {
      if (permissonAvaialble.current?.isCameraPermissionAllowed) {
        let webcams = await getCameras();
        setSelectedWebcamDevice({
          id: webcams[0]?.deviceId,
          label: webcams[0]?.label,
        });
        setDevices((devices) => {
          return { ...devices, webcams };
        });

      }
    } catch (err) {
      console.log("Error in getting camera devices", err);
    }
  };

  const getAudioDevices = async () => {
    try {
      if (permissonAvaialble.current?.isMicrophonePermissionAllowed) {
        let mics = await getMicrophones();
        let speakers = await getPlaybackDevices();
        const hasMic = mics.length > 0;
        if (hasMic) {
          startMuteListener();
        }
        await setSelectedSpeaker({
          id: speakers[0]?.deviceId,
          label: speakers[0]?.label,
        });
        await setSelectedMicDevice({ id: mics[0]?.deviceId, label: mics[0]?.label });
        setDevices((devices) => {
          return { ...devices, mics, speakers };
        });
      }
    } catch (err) {
      console.log("Error in getting audio devices", err);
    }
  };

  // useEffect(() => {
  //   getAudioDevices()
  // }, [])

  const _toggleWebcam = () => {
    const videoTrack = videoTrackRef.current;

    if (webcamEnabled) {
      if (videoTrack) {
        videoTrack.stop();
        setVideoTrack(null);
        setCustomVideoStream(null);
        setWebcamOn(false);
      }
    } else {
      getDefaultMediaTracks({ mic: false, webcam: true });
      setWebcamOn(true);
    }
  };
  
  const _handleToggleMic = () => {
    const audioTrack = audioTrackRef.current;

    if (micEnabled) {
      if (audioTrack) {
        audioTrack.stop();
        setAudioTrack(null);
        setCustomAudioStream(null);
        setMicOn(false);
      }
    } else {
      getDefaultMediaTracks({ mic: true, webcam: false });
      setMicOn(true);
    }
  };

  const changeWebcam = async (deviceId) => {
    if (webcamEnabled) {
      const currentvideoTrack = videoTrackRef.current;
      if (currentvideoTrack) {
        currentvideoTrack.stop();
      }
      const stream = await getVideoTrack({
        webcamId: deviceId,
      });
      console.log("track",stream)
      setCustomVideoStream(stream);
      const videoTracks = stream?.getVideoTracks();
      const videoTrack = videoTracks?.length ? videoTracks[0] : null;
      setVideoTrack(videoTrack);
    }
  };

  const changeMic = async (deviceId) => {
    if (micEnabled) {
      const currentAudioTrack = audioTrackRef.current;
      currentAudioTrack && currentAudioTrack.stop();
      const stream = await getAudioTrack({
        micId: deviceId,
      });
      setCustomAudioStream(stream);
      const audioTracks = stream?.getAudioTracks();
      const audioTrack = audioTracks.length ? audioTracks[0] : null;
      clearInterval(audioAnalyserIntervalRef.current);
      setAudioTrack(audioTrack);
    }
  };

  const getDefaultMediaTracks = async ({ mic, webcam }) => {

    if (mic) {
      const stream = await getAudioTrack({
        micId: selectedMicDevice.id,
      });
      setCustomAudioStream(stream);
      const audioTracks = stream?.getAudioTracks();
      const audioTrack = audioTracks.length ? audioTracks[0] : null;
      setAudioTrack(audioTrack);
    }

    // Display VirtualBG on Joining Screen.
    // if (webcam) {
    //   let customTrack;
    //   if (allowedVirtualBackground) {
    //     customTrack = await getVideoTrack({
    //       webcamId: selectedWebcamDevice?.id,
    //       useVirtualBackground,          
    //     });
    //   } else {
    //     customTrack = await createCameraVideoTrack({
    //       cameraId: selectedWebcamDevice.id,
    //       encoderConfig: resolutions.hd,
    //     });
    //   }
    //   setCustomVideoStream(customTrack);
    //   const videoTracks = customTrack?.getVideoTracks();
    //   const videoTrack = videoTracks?.length ? videoTracks[0] : null;
    //   setVideoTrack(videoTrack);
    // }
    
    // Without VirtualBG on Joining Screen.
    if (webcam) {
      const customTrack = await createCameraVideoTrack({
        cameraId: selectedWebcamDevice.id,
        encoderConfig: resolutions.hd,
      });
      setCustomVideoStream(customTrack);
      const videoTracks = customTrack?.getVideoTracks();
      const videoTrack = videoTracks?.length ? videoTracks[0] : null;
      setVideoTrack(videoTrack);
    }


  };

  async function startMuteListener() {
    const currentAudioTrack = audioTrackRef.current;

    if (currentAudioTrack) {
      if (currentAudioTrack.muted) {
        setDlgMuted(true);
      }

      currentAudioTrack.addEventListener("mute", (ev) => {
        setDlgMuted(true);
      });
    }
  }


  const ButtonWithTooltip = ({ onClick, onState, OnIcon, OffIcon, mic }) => {
    const [tooltipShow, setTooltipShow] = useState(false);
    const btnRef = useRef();
    const tooltipRef = useRef();

    const openTooltip = () => {
      createPopper(btnRef.current, tooltipRef.current, {
        placement: "top",
      });
      setTooltipShow(true);
    };
    const closeTooltip = () => {
      setTooltipShow(false);
    };

    return (
      <>
        <div>
          <button
            ref={btnRef}
            onMouseEnter={openTooltip}
            onMouseLeave={closeTooltip}
            onClick={onClick}
            className={`rounded-full min-w-auto w-11 h-11 flex items-center justify-center ${onState ? "bg-white" : "bg-red-650 text-white"
              }`}
          >
            {onState ? (
              <OnIcon fillcolor={onState ? "#050A0E" : "#fff"} />
            ) : (
              <OffIcon fillcolor={onState ? "#050A0E" : "#fff"} />
            )}
          </button>
        </div>
        <div
          style={{ zIndex: 999 }}
          className={`${tooltipShow ? "" : "hidden"
            } overflow-hidden flex flex-col items-center justify-center pb-1.5`}
          ref={tooltipRef}
        >
          <div className={"rounded-md p-1.5 bg-black "}>
            <p className="text-base text-white ">
              {onState
                ? `Turn off ${mic ? "mic" : "webcam"}`
                : `Turn on ${mic ? "mic" : "webcam"}`}
            </p>
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      <div className="overflow-y-auto flex flex-col flex-1 h-screen bg-white">
        <div className='flex flex-col md:mt-[85px] mt-5 mb-0 pb-0 text-xl items-center justify-center' >{meetingTitle}</div>
        <div className="flex flex-col md:flex-row items-center justify-center md:mt-[30px] ml-16 mr-16 mb-0" >
        {/* <div className="flex flex-1 flex-col md:flex-row items-center justify-center md:m-[72px] ml-16 mr-16 mt-0 mb-0" > */}
          <div className="container grid  md:grid-flow-col grid-flow-row ">
            <div className="grid grid-cols-12" >
              <div className="md:col-span-7 2xl:col-span-7 col-span-12 ">
                <div className="flex items-center justify-center p-1.5 sm:p-4 lg:p-6">
                  <div className="relative w-full md:pl-4 sm:pl-10 pl-5  md:pr-4 sm:pr-10 pr-5 ">
                    <div className="w-full relative" style={{ height: "45vh" }}>
                      <video
                        autoPlay={camAllowed}
                        // autoPlay
                        playsInline
                        muted
                        ref={videoPlayerRef}
                        controls={false}
                        style={{
                          backgroundColor: "#1c1c1c",
                        }}
                        className={
                          "rounded-[10px] h-full w-full object-cover flex items-center justify-center flip"
                        }
                      />

                      {!isMobile ? (
                        <>
                          <div className="absolute top-0 bottom-0 left-0 right-0 flex items-center justify-center">
                            {!webcamEnabled &&
                              participantMode !== participantModes.STEALTH ? (
                              <p className="text-xl xl:text-lg 2xl:text-xl text-white">
                                The camera is off
                              </p>
                            ) : !webcamEnabled &&
                              participantMode === participantModes.STEALTH ? (
                              <p className="text-xl xl:text-lg 2xl:text-xl text-white">
                                You are not permitted to use your microphone and
                                camera.
                              </p>
                            ) : null}
                          </div>
                        </>
                      ) : null}

                      {participantMode !== participantModes.STEALTH && (
                        <div className="absolute xl:bottom-6 bottom-4 left-0 right-0">
                          <div className="container grid grid-flow-col space-x-4 items-center justify-center md:-m-2">
                            {/* If micAllowed=false then invisible the microphone dropdown */}
                            {micAllowed ? (
                              isMicrophonePermissionAllowed ? (<ButtonWithTooltip
                                onClick={_handleToggleMic}
                                onState={micEnabled}
                                mic={true}
                                OnIcon={MicOnIcon}
                                OffIcon={MicOffIcon}
                              />
                            ):( <button
                                disabled
                                className="rounded-full w-11 h-11 flex items-center justify-center bg-gray-300 text-gray-500 cursor-not-allowed"
                                title="Microphone permission not granted"
                              >
                                <MicOffIcon fillcolor="#050A0E" /> {/* Tailwind gray-400 */}
                              </button>)
                            ):(
                              <>
                             <button
                                disabled
                                className="rounded-full w-11 h-11 flex items-center justify-center bg-gray-300 text-gray-500 cursor-not-allowed"
                                title="Mic Not Allowed"
                              >
                                <MicOffIcon fillcolor="#050A0E" /> {/* Tailwind gray-400 */}
                              </button>
                             </>
                            )}

                            {/* If camAllowed=false then invisible the camera dropdown */}
                            {camAllowed ? (
                              isCameraPermissionAllowed?(<ButtonWithTooltip
                                onClick={_toggleWebcam}
                                onState={webcamEnabled}
                                mic={false}
                                OnIcon={WebcamOnIcon}
                                OffIcon={WebcamOffIcon}
                              />
                              ):(<button
                                disabled
                                className="rounded-full w-11 h-11 flex items-center justify-center bg-gray-300 text-gray-500 cursor-not-allowed"
                                title="Camera permission not granted"
                              >
                                <WebcamOffIcon fillcolor="#050A0E" /> {/* Tailwind gray-400 */}
                              </button>)
                            ):(
                             <>
                             <button
                                disabled
                                className="rounded-full w-11 h-11 flex items-center justify-center bg-gray-300 text-gray-500 cursor-not-allowed"
                                title="Camera Not Allowed"
                              >
                                <WebcamOffIcon fillcolor="#050A0E" /> {/* Tailwind gray-400 */}
                              </button>
                             </>
                            )}
                          </div>
                        </div>
                      )}

                      {/* {settingDialogueOpen ? (
                        <SettingDialogueBox
                          open={settingDialogueOpen}
                          onClose={handleClose}
                          popupVideoPlayerRef={popupVideoPlayerRef}
                          popupAudioPlayerRef={popupAudioPlayerRef}
                          changeWebcam={changeWebcam}
                          changeMic={changeMic}
                          setting={setting}
                          setSetting={setSetting}
                          webcams={webcams}
                          mics={mics}
                          setSelectedMic={setSelectedMicDevice}
                          setSelectedWebcam={setSelectedWebcamDevice}
                          videoTrack={videoTrack}
                          audioTrack={audioTrack}
                        />
                      ) : null} */}

                      {/* <div className="absolute xl:bottom-6 bottom-4 left-0 right-0 ">
                        <div className="container grid grid-flow-col space-x-4 items-center justify-center md:-m-2">
                          <ButtonWithTooltip
                            onClick={_handleToggleMic}
                            onState={micEnabled}
                            mic={true}
                            OnIcon={MicOnIcon}
                            OffIcon={MicOffIcon}
                          />
                          <ButtonWithTooltip
                            onClick={_toggleWebcam}
                            onState={webcamEnabled}
                            mic={false}
                            OnIcon={WebcamOnIcon}
                            OffIcon={WebcamOffIcon}
                          />
                        </div>
                      </div> */}
                    </div>

                    {/* {!isMobile && (
                      <div
                        className="m-4 absolute md:left-12 lg:left-24 xl:left-44 md:right-12 lg:right-24 xl:right-44 rounded cursor-pointer bg-gray-700"
                        onClick={(e) => {
                          handleClickOpen();
                        }}
                      >
                        <div className="flex flex-row items-center justify-center m-1">
                          <button className="text-white">
                            <CheckCircleIcon className="h-5 w-5" />
                          </button>
                          <p className="text-base text-white ml-1">
                            Check your audio and video
                          </p>
                        </div>
                      </div>
                    )} */}
                  </div>
                </div>
              </div>
              <div className="md:col-span-5 2xl:col-span-5 col-span-12 md:relative">
                {/* <div className="flex items-center justify-center  p-1.5 sm:p-4 lg:p-4 md:p-3 xl:p-4 mt-0 2xl:mt-4 xl:mt-1 lg:mt-1 md:mt-0"> */}

                <div className="flex items-center justify-center  p-1.5 sm:p-4 lg:p-4 md:p-3 xl:p-4 mt-0 2xl:mt-4 xl:mt-1 lg:mt-1 md:mt-0">
                  <div className="w-full relative" style={{ height: "45vh" }} >
                    <div className="flex flex-1 flex-col  items-center justify-center   sm:m-9 m-3 sm:mt-0 mt-0   xl:m-0 lg:m-0 md:m-0 md:mt-0 lg:mt-0 xl:mt-0   md:absolute md:left-0 md:right-0 md:top-0 md:bottom-0">
                      <MeetingDetailsScreen
                        changeMic={changeMic}
                        mics={mics}
                        speakers={speakers}  // Salim
                        audioTrack={audioTrack}
                        webcams={webcams}
                        changeWebcam={changeWebcam}
                        popupVideoPlayerRef={popupVideoPlayerRef}

                        participantName={participantName}
                        meetingId={meetingId} // Salim
                        isMobile={isMobile}
                        setting={setting}
                        setSetting={setSetting}
                        setParticipantName={setParticipantName}
                        videoTrack={videoTrack}
                        setVideoTrack={setVideoTrack}
                        onClickStartMeeting={onClickStartMeeting}
                        onClickJoin={async (id) => {
                          // console.log("JoiningScreen onclick 7777777777777");
                          // window.parent.postMessage({type:"notify", info:"Join Meeting Button Clicked !"}, 'http://localhost:3000'); // added by Salim
                          const token = await getToken();
                          const valid = await validateMeeting({
                            roomId: id,
                            token,
                          });                          
                          // console.log("JoiningScreen onclick 88888888888");
                          if (valid) {
                            // console.log("JoiningScreen onclick valid 999999999");
                            setToken(token);
                            setMeetingId(id);
                            // if (videoTrack) {
                            //   videoTrack.stop();
                            //   setVideoTrack(null);
                            // }
                            //checkMediaPermission();
                            
                            if( 
                            (!camMandatory || (camMandatory && isCameraPermissionAllowed)) &&
                            (!micMandatory || (micMandatory && isMicrophonePermissionAllowed)) 
                            ) {
                              // console.log("camMandatory:"+camMandatory+" micMandatory:"+micMandatory);
                              // console.log("isCameraPermissionAllowed:"+isCameraPermissionAllowed+" isMicrophonePermissionAllowed:"+isMicrophonePermissionAllowed);
                              // console.log("JoiningScreen onclick 101010101010");

                              onClickStartMeeting();
                            } else {
                              // console.log("JoiningScreen onclick 121221212121212");                                                           
                              checkMediaPermission(camMandatory, micMandatory, camAllowed, micAllowed);
                              // console.log("JoiningScreen onclick After checkMediaPermission 131313");
                              // Check camera denied status
                              navigator.permissions.query({ name: "camera" }).then((res) => {
                                // console.log("JoiningScreen onclick - Camera:", res.state);
                                if (res.state === "denied") {
                                  //alert("Camera access is denied. Please enable it in your browser settings.");
                                  setPopupMessage("Camera access is denied. Please enable it in your browser settings.");
                                  setShowPopup(true); // open popup instead of alert
                                }
                              })
                              .catch((err) => {
                                console.error("Error checking camera permission:", err);
                              });

                              // Check microphone denied status
                              navigator.permissions.query({ name: "microphone" }).then((res) => {
                                // console.log("JoiningScreen onclick microphone:", res.state);
                                if (res.state === "denied") {
                                  //alert("Microphone access is denied. Please enable it in your browser settings.");
                                  setPopupMessage("Microphone access is denied. Please enable it in your browser settings.");
                                  setShowPopup(true); // open popup instead of alert
                                }
                              })
                              .catch((err) => {
                                console.error("Error checking Microphone permission:", err);
                              });
                            }
                            // console.log("JoiningScreen onclick 1414141414");   
                            window.parent.join_button_click(clegId);
                            // Uncomment below For Localhost                   
                            // window.parent.postMessage({type:"join_button_click", clegId: clegId, status:'n'}, '*'); // added by Salim
                          } else alert("Invalid Meeting Id");
                        }}
                      // ***** Commented by salim ************
                      // _handleOnCreateMeeting={async () => { 
                      //   const token = await getToken();
                      //   const _meetingId = await createMeeting({ token });
                      //   setToken(token);
                      //   setMeetingId(_meetingId);
                      //   return _meetingId;
                      // }}
                      // ******************************************//
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ConfirmBox
        open={dlgMuted}
        successText="OKAY"
        onSuccess={() => {
          setDlgMuted(false);
        }}
        title="System mic is muted"
        subTitle="You're default microphone is muted, please unmute it or increase audio
            input volume from system settings."
      />

      <ConfirmBox
        open={dlgDevices}
        successText="DISMISS"
        onSuccess={() => {
          setDlgDevices(false);
        }}
        title="Mic or webcam not available"
        subTitle="Please connect a mic and webcam to speak and share your video in the meeting. You can also join without them."
      />

      <MessageBox
        message={popupMessage}
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
      />
    </>

    
  );
}
