import {
  Constants,
  createCameraVideoTrack,
  createScreenShareVideoTrack,
  useMeeting,
  usePubSub,
  useMediaDevice
} from "@videosdk.live/react-sdk";
import React, { Fragment, useEffect, useMemo, useRef, useState, memo } from "react";
import {
  ClipboardIcon,
  CheckIcon,
  ChevronDownIcon,
  EllipsisHorizontalIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import recordingBlink from "../../static/animations/recording-blink.json";
import useIsRecording from "../../hooks/useIsRecording";
import RecordingIcon from "../../icons/Bottombar/RecordingIcon";
import MicOnIcon from "../../icons/Bottombar/MicOnIcon";
import MicOffIcon from "../../icons/Bottombar/MicOffIcon";
import WebcamOnIcon from "../../icons/Bottombar/WebcamOnIcon";
import WebcamOffIcon from "../../icons/Bottombar/WebcamOffIcon";
import ScreenShareIcon from "../../icons/Bottombar/ScreenShareIcon";
import ChatIcon from "../../icons/Bottombar/ChatIcon";
import EndMeetingIcon from "../../icons/Bottombar/EndMeetingIcon";
import ParticipantsIcon from "../../icons/Bottombar/ParticipantsIcon";
import EndIcon from "../../icons/Bottombar/EndIcon";
import PipOnIcon from "../../icons/Bottombar/PipOnIcon"; // Pranav
import RaiseHandIcon from "../../icons/Bottombar/RaiseHandIcon";
import { OutlinedButton } from "../../components/buttons/OutlinedButton";
import useIsTab from "../../hooks/useIsTab";
import useIsMobile from "../../hooks/useIsMobile";
import useWindowSize from "../../hooks/useWindowSize";
import { MobileIconButton } from "../../components/buttons/MobileIconButton";
import {
  meetingModes,
  participantModes,
  resolutions,
  sideBarModes,
} from "../../utils/common";
import { Dialog, Popover, Transition } from "@headlessui/react";
import { createPopper } from "@popperjs/core";
import { useMeetingAppContext } from "../../context/MeetingAppContext";
import useMediaStream from "../../hooks/useMediaStream";
import ExitScreenIcon from "../../icons/Bottombar/ExitScreenIcon";
import FullScreenIcon from "../../icons/Bottombar/FullScreenIcon";
import { toast } from "react-toastify";
import { nameTructed, trimSnackBarText } from "../../utils/helper";
import OutlineIconTextButton from "../../components/buttons/OutlineIconTextButton";
import PipLayout from "../../components/PipLayout"; // Pranav

// export function BottomBar({ setIsPipLayoutActive, bottomBarHeight, chatEnabled }) {
function BottomBarComponent({ setIsPipLayoutActive, bottomBarHeight, chatEnabled }) {
  const {
    sideBarMode,
    setSideBarMode,
    selectedMicDevice,
    setSelectedMicDevice,
    participantMode,
    stealthModeClicked,
    setStealthModeClicked,
    AllowRaiseHand,
    AllowScreenShare,
    ParticipantPanelView,
    camAllowed,
    micAllowed,
    screenShareMode,
  } = useMeetingAppContext();
  // setInterval(() => {
  // console.log("--selected webcam device printing from bottombar_new", selectedWebcamDevice);
  //   }, 10000);
  // console.log("Render BottomBar");
  const RaiseHandBTN = ({ isMobile, isTab }) => {
    const { publish } = usePubSub("RAISE_HAND");
    const RaiseHand = async() => {
      try {
      await publish("Raise Hand");        
      } catch (error) {
        console.log(error)
      }
    };

    const { width } = useWindowSize();
    const isNewMobile = useIsMobile(400);
    return isNewMobile ? (
      <MobileIconButton
        id="RaiseHandBTN"
        tooltipTitle={"Raise hand"}
        Icon={RaiseHandIcon}
        onClick={RaiseHand}
        buttonText={"Raise Hand"}
      />
    ) : (
      <OutlinedButton
        onClick={RaiseHand}
        tooltip={"Raise Hand"}
        Icon={RaiseHandIcon}
      />
    );
  };
  const RecordingBTN = ({ isMobile, isTab }) => {
    const { startRecording, stopRecording, recordingState } = useMeeting();
    const defaultOptions = {
      loop: true,
      autoplay: true,
      animationData: recordingBlink,
      rendererSettings: {
        preserveAspectRatio: "xMidYMid slice",
      },
      height: 64,
      width: 160,
    };

    const isRecording = useIsRecording();
    const isRecordingRef = useRef(isRecording);

    useEffect(() => {
      isRecordingRef.current = isRecording;
    }, [isRecording]);

    const { isRequestProcessing } = useMemo(
      () => ({
        isRequestProcessing:
          recordingState === Constants.recordingEvents.RECORDING_STARTING ||
          recordingState === Constants.recordingEvents.RECORDING_STOPPING,
      }),
      [recordingState]
    );

    const _handleClick = () => {
      const isRecording = isRecordingRef.current;

      if (isRecording) {
        stopRecording();
      } else {
        startRecording();
      }
    };

    return isNewMobile ? (
      <MobileIconButton
        Icon={RecordingIcon}
        onClick={_handleClick}
        isFocused={isRecording}
        buttonText={
          recordingState === Constants.recordingEvents.RECORDING_STARTED
            ? "Stop Recording"
            : recordingState === Constants.recordingEvents.RECORDING_STARTING
              ? "Starting Recording"
              : recordingState === Constants.recordingEvents.RECORDING_STOPPED
                ? "Start Recording"
                : recordingState === Constants.recordingEvents.RECORDING_STOPPING
                  ? "Stopping Recording"
                  : "Start Recording"
        }
        tooltip={
          recordingState === Constants.recordingEvents.RECORDING_STARTED
            ? "Stop Recording"
            : recordingState === Constants.recordingEvents.RECORDING_STARTING
              ? "Starting Recording"
              : recordingState === Constants.recordingEvents.RECORDING_STOPPED
                ? "Start Recording"
                : recordingState === Constants.recordingEvents.RECORDING_STOPPING
                  ? "Stopping Recording"
                  : "Start Recording"
        }
        lottieOption={isRecording ? defaultOptions : null}
        isRequestProcessing={isRequestProcessing}
      />
    ) : (
      <OutlinedButton
        Icon={RecordingIcon}
        onClick={_handleClick}
        isFocused={isRecording}
        tooltip={
          recordingState === Constants.recordingEvents.RECORDING_STARTED
            ? "Stop Recording"
            : recordingState === Constants.recordingEvents.RECORDING_STARTING
              ? "Starting Recording"
              : recordingState === Constants.recordingEvents.RECORDING_STOPPED
                ? "Start Recording"
                : recordingState === Constants.recordingEvents.RECORDING_STOPPING
                  ? "Stopping Recording"
                  : "Start Recording"
        }
        lottieOption={isRecording ? defaultOptions : null}
        isRequestProcessing={isRequestProcessing}
      />
    );
  };


  const MicBTN = () => {
    const mMeeting = useMeeting();
    const [mics, setMics] = useState([]);
    const [speakers, setSpeakers] = useState([]);
    const localMicOn = mMeeting?.localMicOn;
    const changeMic = mMeeting?.changeMic;
    const {
      selectedMic,
      setSelectedMic,
      selectedSpeaker,
      setSelectedSpeaker,
      isMicrophonePermissionAllowed,
    } = useMeetingAppContext();

    const { getPlaybackDevices } = useMediaDevice();

    useMediaDevice({
      onDeviceChanged
    })

    function onDeviceChanged() {
      getAgentMic();
    }

    const getMics = async () => {
      const mics = await mMeeting.getMics();
      const speakers = await getPlaybackDevices();

      mics && mics?.length && setMics(mics);
      speakers && speakers?.length && setSpeakers(speakers);
    };

    useEffect(() => {
      if (selectedMicDevice.id === null && participantMode === participantModes.AGENT) {
        getAgentMic()

      }
    }, [selectedMicDevice])

    const getAgentMic = async () => {
      let mics = await mMeeting.getMics();
      const speakers = await getPlaybackDevices();

      setSelectedMicDevice({
        id: mics[0]?.deviceId,
        label: mics[0]?.label,
      });
      setSelectedSpeaker({ id: speakers[0].deviceId, label: speakers[0].label });

    };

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
        <OutlinedButton
          Icon={localMicOn ? MicOnIcon : MicOffIcon}
          onClick={() => {
            mMeeting.toggleMic();
          }}
          bgColor={localMicOn ? "bg-gray-750" : "bg-white"}
          borderColor={localMicOn && "#ffffff33"}
          isFocused={localMicOn}
          focusIconColor={localMicOn && "white"}
          tooltip={"Toggle Mic"}
          renderRightComponent={() => {
            return (
              <>
                <Popover className="relative">
                  {({ close }) => (
                    <>
                      <Popover.Button className="flex items-center justify-center mt-1 mr-1">
                        <div
                          ref={btnRef}
                          onMouseEnter={openTooltip}
                          onMouseLeave={closeTooltip}
                        >
                          <button
                            onClick={(e) => {
                              getMics(mMeeting.getMics);
                            }}
                          >
                            <ChevronDownIcon
                              className={isMobile?"h-6 w-6":"h-4 w-4"}
                              style={{
                                color: mMeeting.localMicOn ? "white" : "black",
                              }}
                            />
                          </button>
                        </div>
                      </Popover.Button>
                      <Transition
                        as={Fragment}
                        enter="transition ease-out duration-200"
                        enterFrom="opacity-0 translate-y-1"
                        enterTo="opacity-100 translate-y-0"
                        leave="transition ease-in duration-150"
                        leaveFrom="opacity-100 translate-y-0"
                        leaveTo="opacity-0 translate-y-1"
                      >
                        <Popover.Panel className="absolute left-1/2 bottom-full z-10 mt-3 w-72 -translate-x-1/2 transform px-4 sm:px-0 pb-4">
                          <div className="overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5">
                            <div className={" bg-gray-750 py-1"}>
                              <div>
                                <div className="flex items-center p-3 pb-0">
                                  <p className="ml-3  text-gray-900">
                                    {"MICROPHONE"}
                                  </p>
                                </div>
                                <div className="flex flex-col">
                                  {mics.map(({ deviceId, label }, index) => (
                                    <div
                                      className={`px-3 py-1 my-1 pl-6 text-white text-left ${deviceId === selectedMicDevice.id &&
                                        "bg-gray-150"
                                        }`}
                                    >
                                      <button
                                        className={`flex flex-1 text-left w-full ${deviceId === selectedMicDevice.id &&
                                          "bg-gray-150"
                                          }`}
                                        key={`mics_${deviceId}`}
                                        onClick={() => {
                                          setSelectedMicDevice({
                                            id: deviceId,
                                            label,
                                          });
                                          changeMic(deviceId);
                                          close();
                                        }}
                                      >
                                        {label || `Mic ${index + 1}`}
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <hr className="border border-gray-50 mt-2 mb-1" />
                              <div>
                                <div className="flex items-center p-3 pb-0">
                                  <p className="ml-3 text-sm text-gray-900">
                                    {"SPEAKER"}
                                  </p>
                                </div>
                                <div className="flex flex-col ">
                                  {speakers.map(({ deviceId, label }, index) => (
                                    <div
                                      className={`px-3 py-1 my-1 pl-6 text-white text-left ${deviceId === selectedSpeaker.id &&
                                        "bg-gray-150"
                                        }`}
                                    >
                                      <button
                                        className={`flex flex-1 text-left w-full ${deviceId === selectedSpeaker.id &&
                                          "bg-gray-150"
                                          }`}
                                        key={`speakers_${deviceId}`}
                                        onClick={() => {
                                          setSelectedSpeaker({ id: deviceId });
                                          close();
                                        }}
                                      >
                                        {label || `Speaker ${index + 1}`}
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </Popover.Panel>
                      </Transition>
                    </>
                  )}
                </Popover>
                <div
                  // style={{ zIndex: 999 }}
                  style={{ zIndex: 9 }}
                  className={`${tooltipShow ? "" : "hidden"
                    } overflow-hidden flex flex-col items-center justify-center pb-4`}
                  ref={tooltipRef}
                >
                  <div className={"rounded-md p-1.5 bg-black "}>
                    <p className="text-base text-white ">
                      {"Change microphone"}
                    </p>
                  </div>
                </div>
              </>
            );
          }}
        />
      </>
    );
  };

  const ScreenShareModeBTN = () => {
    const { publish } = usePubSub(`CHANGE_MODE`, {});

    const { meetingMode } = useMeetingAppContext();

    return (
      <OutlineIconTextButton
        onClick={async() => {
          try {
          await publish(
            {
              mode:
                meetingMode === meetingModes.SCREEN_SHARE
                  ? meetingModes.CONFERENCE
                  : meetingModes.SCREEN_SHARE,
            },
            {
              persist: true,
            }
          );  
          } catch (error) {
            
          }
        }}
        isFocused={meetingMode === meetingModes.SCREEN_SHARE}
        buttonText={
          meetingMode === meetingModes.SCREEN_SHARE
            ? "Stop screen share mode"
            : "Screen share mode"
        }
        tooltip={
          meetingMode === meetingModes.SCREEN_SHARE
            ? "Stop screen share mode"
            : "Screen share mode"
        }
      />
    );
  };

  // Salim --------------
  const [isPipModeOn, setIsPipModeOn] = useState(true);

  const PipBTN = ({ setIsPipLayoutActive }) => {

    // Track the current state of PiP layout     
    const handleClick = () => {
      // console.log("Before setState:", isPipModeOn); // Log current state        
      setIsPipModeOn((prevState) => {
        const newState = !prevState;
        // console.log("Inside setState functional update. New state:", newState);
        return newState;
      });
      // console.log("After setState call (state has NOT updated yet):", isPipModeOn);
      setIsPipLayoutActive((prevIsPipLayoutActive) => {
        toast(`Pip Mode ${!prevIsPipLayoutActive ? 'On' : 'Off'}`, {
          position: "top-left",
          autoClose: 2000,
          hideProgressBar: true,
          closeButton: false,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "light",
        });
        return !prevIsPipLayoutActive
      });
    };
    // ------ Salim ------------
    // useEffect(() => {
    //   // console.log("isPipModeOn has been updated:", isPipModeOn);
    // }, [isPipModeOn]); // This runs whenever isPipModeOn changes
    // -----------------------

    const { participants } = useMeeting();
    const participantCount = [...participants.keys()].filter(
        (key) => key.substring(0, 7) !== participantModes.STEALTH
    ).length;
  
    return (
    <>
      {/* {participantCount > 1 &&  ( */}
      {participantCount > 1 && participantMode !== participantModes.SCREENSHARE && (
        <OutlinedButton
          Icon={(props) => <PipOnIcon {...props} isPipModeOn={isPipModeOn} />}
          onClick={handleClick}
          tooltip="Toggle PIP"
        />
      )}
    </>
    );
  };
  // Salim --------------

  const EndBTN = () => {
    const { end, localParticipant } = useMeeting();

    return (
      <OutlineIconTextButton
        Icon={EndIcon}
        onClick={() => {
          toast(
            `${trimSnackBarText(
              nameTructed(localParticipant.displayName, 15)
            )} end the meeting.`,
            {
              position: "top-left",
              autoClose: 4000,
              hideProgressBar: true,
              closeButton: false,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
              theme: "light",
            }
          );
          end();
        }}
        buttonText={<img
          src="https://picsum.photos/20/20"
          alt="End Meeting Icon"
          // style={{ width: '20px', height: '20px', marginRight: '4px',marginLeft: '4px',marginTop: '2px',marginBottom: '2px' }}
          style={{ width: '20px', height: '20px', marginRight: '8px' }} // Salim
        />}
        tooltip={<img
          src="https://your-image-url.com/icon.png"
          alt="End Meeting Icon"
          style={{ width: '20px', height: '20px', marginRight: '8px' }}
        />}
      />
    );
  };

  // Salim -------------------------------------------------------
  // const EndMeetingButton = () => {
  const EndMeetingButton = ({ endMeeting }) => {  // Salim
    const { end, localParticipant } = useMeeting();

    // Salim --------------
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const handleEndMeeting = () => {
      setIsPopupOpen(true);
    };

    const confirmEndMeeting = () => {
      //console.log("PartID: "+localParticipant.id);
      if (typeof window.parent.end_meeting_button_click === 'function') {
        if (!window.parent.end_meeting_button_click(localParticipant.id)) return;
      }      
      // To run on localhost uncomment below code.
      // window.parent.postMessage({type:"end_meeting_button_click", clegId: localParticipant.id}, '*');
      end();
      setIsPopupOpen(false);
      toast(
        `${localParticipant?.displayName?.substring(0, 15)} ended the meeting.`,
        {
          position: "top-left",
          autoClose: 4000,
          hideProgressBar: true,
          closeButton: false,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "light",
        }
      );
      window.parent.postMessage({ type: "notify", info: "End the meeting." }, '*');
    };

    const cancelEndMeeting = () => {
      setIsPopupOpen(false);
      window.parent.postMessage({ type: "notify", info: "User canceled ending the meeting." }, '*');
    };
    // Salim -------------

    return (
      // <OutlinedButton
      //   Icon={EndMeetingIcon}
      //   // Icon={EndIcon}
      //   bgColor="bg-red-150"
      //   onClick={() => {
      //     toast(
      //       `${trimSnackBarText(
      //         nameTructed(localParticipant.displayName, 15)
      //       )} end the meeting.`,
      //       {
      //         position: "top-left",
      //         autoClose: 4000,
      //         hideProgressBar: true,
      //         closeButton: false,
      //         pauseOnHover: true,
      //         draggable: true,
      //         progress: undefined,
      //         theme: "light",
      //       }            
      //     );
      //     window.parent.postMessage({type:"notify", info:"End the meeting."}, '*');
      //     end();
      //   }}
      //   tooltip="End Meeting"
      // />
      <>

        <OutlinedButton
          Icon={EndIcon}
          bgColor="bg-red-150"
          onClick={handleEndMeeting}
          tooltip="End Meeting"
        />
        {isPopupOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-gray-700 bg-opacity-50 z-50">
            <div className="bg-white p-6 rounded shadow-lg">
              <h2 className="text-lg font-semibold mb-4">
                Are you sure you want to end the meeting?
              </h2>

              <div className="flex justify-end space-x-4">
                <button
                  className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                  onClick={cancelEndMeeting}
                >
                  Cancel
                </button>

                <button
                  className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-red-150"
                  onClick={confirmEndMeeting}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };
  // Salim --------------------------------------------------------

  const WebCamBTN = () => {
    const mMeeting = useMeeting();
    const [webcams, setWebcams] = useState([]);
    const localWebcamOn = mMeeting?.localWebcamOn;
    const changeWebcam = mMeeting?.changeWebcam;

    // Salim -------
    // const getWebcams = async (mGetWebcams) => {
    //   const webcams = await mGetWebcams();
    //   webcams && webcams?.length && setWebcams(webcams);
    // };
    // Salim ------

    const [tooltipShow, setTooltipShow] = useState(false);
    const btnRef = useRef();
    const tooltipRef = useRef();

    const openTooltip = () => {
      createPopper(btnRef.current, tooltipRef.current, { placement: "top" });
      setTooltipShow(true);
    };
    const closeTooltip = () => setTooltipShow(false);

    const { getVideoTrack } = useMediaStream();
    const {
      useVirtualBackground,
      setUseVirtualBackground,
      allowedVirtualBackground,
      selectedWebcamDevice,
      setSelectedWebcamDevice,
    } = useMeetingAppContext();

    useMediaDevice({
      onDeviceChanged
    })


    function onDeviceChanged() {
      getAgentCamera()

    }

    const getWebcams = async () => {
      let cameras = await mMeeting.getWebcams();
      cameras && cameras?.length && setWebcams(cameras);

    };

    useEffect(() => {
      if (selectedWebcamDevice.id === null && participantMode === participantModes.AGENT) {
        getAgentCamera()

      }
    }, [selectedWebcamDevice])

    const getAgentCamera = async () => {
      let cameras = await mMeeting.getWebcams();

      setSelectedWebcamDevice({
        id: cameras[0]?.deviceId,
        label: cameras[0]?.label,
      });

    };

    //console.log("selected", selectedWebcamDevice)
    return (
      <OutlinedButton
        Icon={localWebcamOn ? WebcamOnIcon : WebcamOffIcon}
        onClick={async () => {
          let track;
          if (!localWebcamOn) {
            //const facingMode = selectedWebcamDevice?.facingMode || "user";
            if (allowedVirtualBackground) {
              track = await getVideoTrack({
                webcamId: selectedWebcamDevice?.id,
                useVirtualBackground,
                //facingMode,
              });
            } else {
              track = await createCameraVideoTrack({
                cameraId: selectedWebcamDevice?.id,
                optimizationMode: "motion",
                encoderConfig: resolutions.hd,
                //facingMode,
                multiStream: false,
              });
            }
          }
          console.log("useVirtualBackground: ", useVirtualBackground);
          console.log("track", track?.getVideoTracks())
          mMeeting.toggleWebcam(track);
        }}
        bgColor={localWebcamOn ? "bg-gray-750" : "bg-white"} // Salim
        borderColor={localWebcamOn && "#ffffff33"} // Salim
        isFocused={localWebcamOn} // Salim
        focusIconColor={localWebcamOn && "white"} // Salim
        tooltip="Toggle Webcam"
        renderRightComponent={() => (
          <>
            <Popover className="relative">
              {({ close }) => (
                <>
                  <Popover.Button className="flex items-center justify-center mt-1 mr-1">
                    <div
                      ref={btnRef}
                      onMouseEnter={openTooltip}
                      onMouseLeave={closeTooltip}
                    >
                      <button
                        onClick={() => {
                          getWebcams();
                        }}
                      >
                        <ChevronDownIcon
                          className={isMobile?"h-6 w-6":"h-4 w-4"}
                          style={{
                            color: localWebcamOn ? "white" : "black",
                          }}
                        />
                      </button>
                    </div>
                  </Popover.Button>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 translate-y-1"
                    enterTo="opacity-100 translate-y-0"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0"
                    leaveTo="opacity-0 translate-y-1"
                  >
                    <Popover.Panel className="absolute left-1/2 bottom-full z-10 mt-3 w-72 -translate-x-1/2 transform px-4 sm:px-0 pb-4">
                      {/* <div className="overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 bg-gray-750 py-1"> */}
                      <div className="overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5">
                        <div className={" bg-gray-750 py-1"}>
                          <div>
                            <div className="flex items-center p-3 pb-0">
                              <p className="ml-3 text-sm text-gray-900">
                                {"WEBCAM"}
                              </p>
                            </div>
                            <div className="flex flex-col">


                              {webcams.map(({ deviceId, label, facingMode }, index) => (
                                <div
                                  key={deviceId}
                                  className={`px-3 py-1 my-1 pl-6 text-white text-left ${deviceId === selectedWebcamDevice?.id && "bg-gray-150"
                                    }`}
                                >
                                  <button
                                    // Salim -----------
                                    className={`flex flex-1 text-left w-full ${deviceId ===
                                      selectedWebcamDevice?.id &&
                                      "bg-gray-150"
                                      }`}
                                    key={`output_webcams_${deviceId}`}
                                    // Salim -------------
                                    onClick={async () => {
                                      setSelectedWebcamDevice({
                                        id: deviceId,
                                        label,
                                      });

                                      if (allowedVirtualBackground) {
                                        const track = await getVideoTrack({
                                          webcamId: deviceId,
                                          useVirtualBackground,
                                          //facingMode,
                                        });
                                        changeWebcam(track);
                                      } else {
                                        const track = await createCameraVideoTrack({
                                          cameraId: deviceId,
                                          optimizationMode: "motion",
                                          encoderConfig: resolutions.hd,
                                          //facingMode,
                                          multiStream: false,
                                        });
                                        changeWebcam(track);
                                      }

                                      close();
                                    }}
                                  >
                                    {label
                                      ? `${label} (${facingMode === "user" ? "Front" : "Back"})`
                                      : `Webcam ${index + 1}`}
                                  </button>
                                </div>
                              ))}

                            </div>
                            {allowedVirtualBackground && (
                              <button
                                className="flex items-center p-3"
                                onClick={async () => {
                                  const track = await getVideoTrack({
                                    webcamId: selectedWebcamDevice?.id,
                                    useVirtualBackground: !useVirtualBackground,
                                    //facingMode: selectedWebcamDevice?.facingMode || "user",
                                  });
                                  setUseVirtualBackground(!useVirtualBackground);
                                  changeWebcam(track);
                                  close();
                                }}
                              >
                                {useVirtualBackground ? (
                                  <CheckCircleIcon className="h-5 w-5 text-green-150" />
                                ) : (
                                  <div className="w-5 h-5 rounded-full border-[1px] border-gray-500" />
                                )}
                                <p className="ml-3 text-sm text-gray-900">Virtual Background</p>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Popover.Panel>
                  </Transition>
                </>
              )}
            </Popover>
            <div
              // style={{ zIndex: 999 }}
              style={{ zIndex: 9 }}
              className={`${tooltipShow ? "" : "hidden"
                } overflow-hidden flex flex-col items-center justify-center pb-4`}
              ref={tooltipRef}
            >
              <div className="rounded-md p-1.5 bg-black">
                <p className="text-base text-white">Change webcam</p>
              </div>
            </div>
          </>
        )}
      />
    );
  };




  let windowsize = 0;

  if (participantMode === participantModes.AGENT) {
    // windowsize = 300;
    windowsize = 550;
  } else if (participantMode === participantModes.CLIENT) {
    windowsize = 550;
  } else if (participantMode === participantModes.SCREENSHARE) {
    windowsize = 250;
  }
  // console.log(participantModes.CLIENT);

  const isNewMobile = useIsMobile(windowsize);


  const ScreenShareBTN = ({ isMobile, isTab }) => {
    const { localScreenShareOn, toggleScreenShare, presenterId } = useMeeting();
    
    // if(isMobile){
    //   return null;
    // }

    return isNewMobile ? (
      <MobileIconButton
        id="screen-share-btn"
        tooltipTitle={
          presenterId
            ? localScreenShareOn
              ? "Stop Presenting"
              : null
            : "Present Screen"
        }
        buttonText={
          presenterId
            ? localScreenShareOn
              ? "Stop Presenting"
              : null
            : "Present Screen"
        }
        isFocused={localScreenShareOn}
        Icon={ScreenShareIcon}
        onClick={async () => {
          // let customTrack = await createScreenShareVideoTrack({
          //   optimizationMode: "text",
          //   encoderConfig: "h720p_15fps",
          // });
          // toggleScreenShare(customTrack);

          toggleScreenShare();
        }}
        // disabled={presenterId ? (localScreenShareOn ? false : true) : false}
        disabled={
          presenterId
            ? localScreenShareOn
              ? false
              : true
            : isNewMobile
              ? false
              : false
        }
      />
    ) : (
      <OutlinedButton
        Icon={ScreenShareIcon}
        onClick={async () => {
          // let customTrack = await createScreenShareVideoTrack({
          //   optimizationMode: "text",
          //   encoderConfig: "h720p_15fps",
          // });
          // toggleScreenShare(customTrack);

          toggleScreenShare();          
        }}
        isFocused={localScreenShareOn}
        tooltip={
          presenterId
            ? localScreenShareOn
              ? "Stop Presenting"
              : null
            : "Present Screen"
        }
        disabled={presenterId ? (localScreenShareOn ? false : true) : false}
      />
    );
  };

  const SWITCHSTEALTHMODEBTN = ({ isMobile, isTab }) => {
    const { muteMic, disableWebcam, disableScreenShare, localParticipant, changeMode } =
      useMeeting();

    const { publish } = usePubSub(`STEALTH_MODE_CHANGE`, {});

    const isStealthModeClickedRef = useRef(stealthModeClicked);

    useEffect(() => {
      isStealthModeClickedRef.current = stealthModeClicked;
    }, [stealthModeClicked]);

    const _handleClick = async() => {
      const isStealthModeClicked = isStealthModeClickedRef.current;
      setStealthModeClicked((s) => !s);

      if (isStealthModeClicked) {
        changeMode("RECV_ONLY");
        // muteMic();
        // disableWebcam();
        // disableScreenShare();

        try {
          await publish(
          {
            participantId: localParticipant.id,
            mode: "ADD",
          },
          {
            persist: true,
          }
        );
        } catch (error) {
          
        }
      } else {
        changeMode("SEND_AND_RECV");
        try {
          await publish(
          {
            participantId: localParticipant.id,
            mode: "REMOVE",
          },
          {
            persist: true,
          }
        ); 
        } catch (error) {
          
        }
      }
    };

    return (
      <OutlineIconTextButton
        buttonText={
          stealthModeClicked ? "Switch to stealth" : "Switch to normal"
        }
        tooltipTitle={
          stealthModeClicked ? "Switch to stealth" : "Switch to normal"
        }
        onClick={_handleClick}
      />
    );
  };

  const LeaveBTN = () => {
    // const { leave, localParticipant } = useMeeting();
    const { leave, localParticipant } = useMeeting({
        onMeetingLeft: () => {          
            // ✅ Fired when meeting is actually left
            if (typeof window.parent.leave_meeting_button_click === "function") {
              window.parent.leave_meeting_button_click(localParticipant.id);
            }

            // For localhost
            // window.parent.postMessage({ type: "leave_meeting_button_click", clegId: localParticipant.id }, "*");

            window.parent.postMessage(
              { type: "notify", info: "Left the meeting." },"*"
            );

            toast(
            `${trimSnackBarText(
              nameTructed(localParticipant.displayName, 15)
            )} left the meeting.`,
            {
              position: "top-left",
              autoClose: 4000,
              hideProgressBar: true,
              closeButton: false,
              pauseOnHover: true,
              draggable: true,
              progress: undefined,
              theme: "light",
            }
          );

        },
    });
    return (
      <OutlinedButton
        Icon={EndIcon}
        bgColor="bg-red-150"
        onClick={() => {          
          leave();
        }}
        // tooltip="Leave Meeting"
        tooltip={
          participantMode === participantModes.SCREENSHARE &&
          screenShareMode === "sharer"
            ? "End Meeting"
            : "Leave Meeting"
        }
      />
    );
  };
    //console.log("chatEnabled: " +chatEnabled);
   const ChatBTN = ({ isMobile, isTab }) => {
    // Only render if chat is enabled
    // if (!chatEnabled) {
    //   return null;
    // }

    // if(participantMode === participantModes.CLIENT && !chatEnabled) {
    if((participantMode === participantModes.CLIENT && !chatEnabled) || 
    (participantMode === participantModes.AGENT && !chatEnabled) || 
    (participantMode === participantModes.SCREENSHARE && !chatEnabled)) {
      return null;
    }

    return isNewMobile ? (
      <MobileIconButton
        tooltipTitle={"Chat"}
        buttonText={"Chat"}
        Icon={ChatIcon}
        isFocused={sideBarMode === sideBarModes.CHAT}
        onClick={() => {
          if (typeof window.parent.chat_button_click === "function") {
            window.parent.chat_button_click();
          }
          // To run on localhost uncomment below code.
          // window.parent.postMessage({type:"chat_button_click"}, '*');

          setSideBarMode((s) =>
            s === sideBarModes.CHAT ? null : sideBarModes.CHAT
          );
        }}
      />
    ) : (
      <OutlinedButton
        Icon={ChatIcon}
        onClick={() => {
          if (typeof window.parent.chat_button_click === "function") {
            window.parent.chat_button_click();
          }
          // To run on localhost uncomment below code.
          // window.parent.postMessage({type:"chat_button_click"}, '*');

          setSideBarMode((s) =>
            s === sideBarModes.CHAT ? null : sideBarModes.CHAT
          );
        }}
        isFocused={sideBarMode === "CHAT"}
        tooltip="View Chat"
      />
    );
  };

  const ParticipantsBTN = ({ isMobile, isTab }) => {
    const { participants } = useMeeting();
    const { stealthParticipantArr } = useMeetingAppContext();

    const regularParticipantIds = [...participants.keys()].filter(
      (participantId) => {
        return !stealthParticipantArr.includes(participantId);
      }
    );
    // const participantCount = [...participants.keys()].filter(
    //   (key) => key.substring(0, 7) !== participantModes.STEALTH
    // ).length;
    return isNewMobile ? (
      <MobileIconButton
        tooltipTitle={"Participants"}
        isFocused={sideBarMode === sideBarModes.PARTICIPANTS}
        buttonText={"Participants"}
        disabledOpacity={1}
        Icon={ParticipantsIcon}
        onClick={() => {
          setSideBarMode((s) =>
            s === sideBarModes.PARTICIPANTS ? null : sideBarModes.PARTICIPANTS
          );
        }}
        // badge={`${new Map(participants)?.size}`}
        badge={`${regularParticipantIds.length}`}
      />
    ) : (
      <OutlinedButton
        Icon={ParticipantsIcon}
        onClick={() => {
          setSideBarMode((s) =>
            s === sideBarModes.PARTICIPANTS ? null : sideBarModes.PARTICIPANTS
          );
        }}
        isFocused={sideBarMode === sideBarModes.PARTICIPANTS}
        tooltip={"Participants"}
        // badge={`${new Map(participants)?.size}`}
        badge={`${regularParticipantIds.length}`}
      />
    );
  };

  const MeetingIdCopyBTN = () => {
    const { meetingId } = useMeeting();
    const [isCopied, setIsCopied] = useState(false);
    return (
      <div className="flex items-center justify-center lg:ml-0 ml-4 mt-4 xl:mt-0">
        <div className="flex border-2 border-gray-850 p-2 rounded-md items-center justify-center">
          <h1 className="sm:text-black md:text-white lg:text-black text-white text-base ">
            {meetingId}
          </h1>
          <button
            className="ml-2"
            onClick={() => {
              navigator.clipboard.writeText(meetingId);
              setIsCopied(true);
              setTimeout(() => {
                setIsCopied(false);
              }, 3000);
            }}
          >
            {isCopied ? (
              <CheckIcon className="h-5 w-5 sm:text-white md:text-white lg:text-black text-white" />
            ) : (
              <ClipboardIcon className="h-5 w-5 sm:text-white md:text-white lg:text-black text-white" />
            )}
          </button>
        </div>
      </div>
    );
  };

  const LandscapeModeBTN = () => {
    const { setIsLandscape, isLandscape } = useMeetingAppContext();
    return (
      <OutlinedButton
        Icon={isLandscape ? ExitScreenIcon : FullScreenIcon}
        onClick={() => {
          setIsLandscape((s) => !s);
        }}
        isFocused={isLandscape}
        tooltip={isLandscape ? "Exit Full Screen" : "Full Screen"}
      />
    );
  };

  const tollTipEl = useRef();
  const isMobile = useIsMobile();
  const isTab = useIsTab();
  const [open, setOpen] = useState(false);

  const handleClickFAB = () => {
    // if (typeof window.parent.hide_logo === 'function') {
    //     if (!window.parent.hide_logo()) return;
    // }
    // if (typeof window.parent.show_logo === 'function') {
    //     if (!window.parent.show_logo()) return;
    // } 
    // window.parent.postMessage({ type: "hide_logo", info: "hide_logo" }, "*");
    // window.parent.postMessage({ type: "show_logo", info: "show_logo" }, "*");
    setOpen(true);
  };

  const handleCloseFAB = () => {
    setOpen(false);
  };

  const BottomBarButtonTypes = useMemo(
    () => ({
      END_CALL: "END_CALL",
      CHAT: "CHAT",
      PARTICIPANTS: "PARTICIPANTS",
      SCREEN_SHARE: "SCREEN_SHARE",
      WEBCAM: "WEBCAM",
      MIC: "MIC",
      RAISE_HAND: "RAISE_HAND",
      RECORDING: "RECORDING",
      MEETING_ID_COPY: "MEETING_ID_COPY",
      LANDSCAPE_MODE_BUTTON: "LANDSCAPE_MODE_BUTTON",
      SCREEN_SHARE_MODE_BUTTON: "SCREEN_SHARE_MODE_BUTTON",
      END_MEETING: "END_MEETING",
    }),
    []
  );

  // const otherFeatures = [
  //   { icon: BottomBarButtonTypes.RAISE_HAND },
  //   { icon: BottomBarButtonTypes.SCREEN_SHARE },
  //   { icon: BottomBarButtonTypes.CHAT },
  //   { icon: BottomBarButtonTypes.RECORDING },
  //   { icon: BottomBarButtonTypes.PARTICIPANTS },
  //   { icon: BottomBarButtonTypes.MEETING_ID_COPY },
  //   { icon: BottomBarButtonTypes.LANDSCAPE_MODE_BUTTON },
  //   { icon: BottomBarButtonTypes.SCREEN_SHARE_MODE_BUTTON },
  //   { icon: BottomBarButtonTypes.END_MEETING },
  // ];


  const otherFeatures = [
    ...(participantMode !== participantModes.AGENT ? [{ icon: BottomBarButtonTypes.RAISE_HAND }] : []),
    { icon: BottomBarButtonTypes.SCREEN_SHARE },
    ...(chatEnabled ? [{ icon: BottomBarButtonTypes.CHAT }] : []),
    ...(participantMode !== participantModes.AGENT ? [{ icon: BottomBarButtonTypes.RECORDING }] : []),
    // { icon: BottomBarButtonTypes.RECORDING },
    { icon: BottomBarButtonTypes.PARTICIPANTS },
    { icon: BottomBarButtonTypes.MEETING_ID_COPY },
    { icon: BottomBarButtonTypes.LANDSCAPE_MODE_BUTTON },
    { icon: BottomBarButtonTypes.SCREEN_SHARE_MODE_BUTTON },
    { icon: BottomBarButtonTypes.END_MEETING },
  ];

  const { width } = useWindowSize();

  return isNewMobile ? (
    <div
      className="flex items-center justify-center"
      style={{ height: bottomBarHeight }}
    >
      {/* {participantMode !== participantModes.AGENT && <LeaveBTN />} */}

      {/* {participantMode === participantModes.STEALTH && <SWITCHSTEALTHMODEBTN />} */}

      <PipBTN setIsPipLayoutActive={setIsPipLayoutActive} />

      {(stealthModeClicked || participantMode !== participantModes.STEALTH) && (
        <>
          {(participantMode === participantModes.AGENT && (camAllowed) || (participantMode === participantModes.CLIENT && (camAllowed))) && (              
            <WebCamBTN />
          )}
          {/* {participantMode !== participantModes.AGENT && <LandscapeModeBTN />} */}
          {(participantMode === participantModes.AGENT && (micAllowed) || (participantMode === participantModes.CLIENT && (micAllowed))) && (              
            <MicBTN />
          )}          
        </>
      )}
      {/* <MicBTN />
      <WebCamBTN />
      <LandscapeModeBTN /> */}
      {/* <EndBTN/> */}
      <OutlinedButton Icon={EllipsisHorizontalIcon} onClick={handleClickFAB} tooltip={"Menu"} />
      <Transition appear show={Boolean(open)} as={Fragment}>
        <Dialog
          as="div"
          className="relative"
          style={{ zIndex: 9999 }}
          onClose={handleCloseFAB}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="translate-y-full opacity-0 scale-95"
            enterTo="translate-y-0 opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="translate-y-0 opacity-100 scale-100"
            leaveTo="translate-y-full opacity-0 scale-95"
          >
            <div className="fixed inset-0 overflow-y-hidden">
              <div className="flex h-screen items-end justify-center text-center">
                <Dialog.Panel className="w-screen transform overflow-hidden bg-gray-800 shadow-xl transition-all">
                  <div className="grid container bg-gray-800 py-6">
                    {/* <div className="grid grid-cols-12 gap-2"> */}
                    <div className="flex flex-wrap justify-center gap-2">
                      {otherFeatures.map(({ icon }) => {
                        return (
                          <div
                            className={`grid items-center justify-center ${icon === BottomBarButtonTypes.MEETING_ID_COPY
                              ? "col-span-7 sm:col-span-5 md:col-span-3"
                              : "col-span-4 sm:col-span-3 md:col-span-2"
                              }`}
                          >
                            {
                            icon === BottomBarButtonTypes.RAISE_HAND && 
                              // (stealthModeClicked || participantMode !== participantModes.CLIENT || AllowRaiseHand) 
                              // (participantMode !== participantModes.CLIENT)  
                              ((participantMode === "AGENT" && AllowRaiseHand) || (participantMode === "CLIENT" && AllowRaiseHand)) 
                              ? (
                              <RaiseHandBTN
                              //  isMobile={isMobile} isTab={isTab} 
                              />
                            ) : icon === BottomBarButtonTypes.SCREEN_SHARE &&                              
                              (
                                //stealthModeClicked || participantMode !== participantModes.CLIENT || AllowScreenShare
                                (participantMode === participantModes.CLIENT && AllowScreenShare) || 
                                (participantMode === participantModes.AGENT && AllowScreenShare) ||
                                (participantMode === participantModes.SCREENSHARE && AllowScreenShare && screenShareMode==='sharer')
                                
                                // ||
                                // (participantMode === participantModes.SCREENSHARE && AllowScreenShare) 
                              ) ? (
                                <>
                                <ScreenShareBTN
                                // isMobile={isMobile}
                                // isTab={isTab}
                                />                                
                                </>                                
                              
                            ) : icon === BottomBarButtonTypes.CHAT &&
                              (stealthModeClicked ||
                                participantMode !== participantModes.STEALTH) ? (
                              <ChatBTN
                              //  isMobile={isMobile} isTab={isTab} 
                              />                             

                            ) : icon === BottomBarButtonTypes.PARTICIPANTS && 
                                                          
                              //ParticipantPanelView || participantMode !== participantModes.CLIENT) ? (
                              (ParticipantPanelView && participantMode === participantModes.CLIENT) &&
                              (ParticipantPanelView && participantMode === participantModes.AGENT) ? (
                                <ParticipantsBTN
                                // isMobile={isMobile}
                                // isTab={isTab}
                                />
                              
                            ) : icon === BottomBarButtonTypes.RECORDING &&
                              (stealthModeClicked || participantMode === participantModes.STEALTH) ? (
                              <RecordingBTN
                              //  isMobile={isMobile} isTab={isTab} 
                              />
                            ) :  icon === BottomBarButtonTypes.LeaveBTN &&
                              (stealthModeClicked || (participantMode === participantModes.SCREENSHARE) && (screenShareMode==='viewer')) ? (
                              <LeaveBTN />
                            ) : null

                            // icon ===
                              //   BottomBarButtonTypes.MEETING_ID_COPY ? (
                              //   <MeetingIdCopyBTN
                              //     isMobile={isMobile}
                              //     isTab={isTab}
                              //   />
                              // ) :
                              // icon ===
                              //     BottomBarButtonTypes.SCREEN_SHARE_MODE_BUTTON &&
                              //   participantMode === participantModes.AGENT ? (
                              //   <ScreenShareModeBTN />
                              // ) :
                              // icon === BottomBarButtonTypes.END_MEETING &&
                              //   participantMode === participantModes.AGENT ? (
                              //   // <EndBTN/>
                              //   <EndMeetingButton />
                              // ) : 
                              // icon === BottomBarButtonTypes.END_MEETING && (participantMode !== participantModes.AGENT) ? (
                              //   <>
                              //   <LeaveBTN />
                              //   </>                                                                
                              // ) : 
                              // null
                            }
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </Dialog.Panel>
              </div>
            </div>
          </Transition.Child>
        </Dialog>
      </Transition>
      {/* {(participantMode === participantModes.AGENT && (micAllowed) || (participantMode === participantModes.CLIENT && (micAllowed))) && (              
        <EndMeetingButton />
      )} */}
      {(participantMode === participantModes.AGENT) && (              
        <EndMeetingButton />
      )}
      {(participantMode === participantModes.CLIENT || participantMode === participantModes.STEALTH) && (              
        <LeaveBTN />
      )}
      {(participantMode === participantModes.SCREENSHARE) && (AllowScreenShare) && (screenShareMode==='sharer') && (
        // <EndMeetingButton />
        <LeaveBTN />
      )}
      {(participantMode === participantModes.SCREENSHARE) && (AllowScreenShare) && (screenShareMode==='viewer') && (
        // <EndMeetingButton />
        <LeaveBTN />
      )}
      
    </div>
  ) : (     
    // <div className="md:flex lg:px-2 xl:px-6 pb-2 px-2 hidden">
    <div className="md:flex lg:px-2 xl:px-6 pb-2 px-2 lg:ml-25 ml-1 mt-4 xl:mt-0">
      {/* <MeetingIdCopyBTN /> */}

      <div className="flex flex-1 items-center justify-center" ref={tollTipEl}>
        {participantMode === participantModes.STEALTH && (
          <SWITCHSTEALTHMODEBTN />
        )}

        {(stealthModeClicked ||
          participantMode !== participantModes.STEALTH) && (
            <>              
              {
              participantMode === participantModes.CLIENT && (AllowRaiseHand) && (
              // ((participantMode === participantModes.CLIENT && AllowRaiseHand) ||
              // (participantMode === participantModes.AGENT && AllowRaiseHand)) && (
                <RaiseHandBTN
                //  isMobile={isMobile} isTab={isTab} 
                />
              )}
              {
              participantMode === participantModes.AGENT && (AllowRaiseHand) && (              
                <RaiseHandBTN
                //  isMobile={isMobile} isTab={isTab} 
                />
              )}

              {/* Salim --- */}
              <PipBTN setIsPipLayoutActive={setIsPipLayoutActive} />

              {/* <WebCamBTN /> */}
              {(participantMode === participantModes.AGENT && (camAllowed) || (participantMode === participantModes.CLIENT && (camAllowed))) && (              
                <WebCamBTN />
              )}
              {/* <MicBTN /> */}
              {(participantMode === participantModes.AGENT && (micAllowed) || (participantMode === participantModes.CLIENT && (micAllowed))) && (              
                <MicBTN />
              )}
              
              {/* <ScreenShareBTN
            //  isMobile={isMobile} isTab={isTab} 
             /> */}              
              {participantMode === participantModes.CLIENT && (AllowScreenShare) && (
                <ScreenShareBTN
                //  isMobile={isMobile} isTab={isTab} 
                />
              )}
              {participantMode === participantModes.AGENT && (AllowScreenShare) && (
                <ScreenShareBTN
                //  isMobile={isMobile} isTab={isTab} 
                />
              )}
              {(participantMode === participantModes.SCREENSHARE) && (AllowScreenShare) && (screenShareMode==='sharer') && (
                <ScreenShareBTN
                //  isMobile={isMobile} isTab={isTab} 
                />
              )}

              {(stealthModeClicked ||
                participantMode !== participantModes.STEALTH) && (
                  <ChatBTN
                  // isMobile={isMobile} isTab={isTab} 
                  />
                )}
              {/* <ParticipantsBTN 
        // isMobile={isMobile} isTab={isTab} 
        /> */}              
              {participantMode === participantModes.CLIENT && (ParticipantPanelView) && (
                <ParticipantsBTN
                // isMobile={isMobile} isTab={isTab} 
                />
              )}
              {participantMode === participantModes.AGENT && (ParticipantPanelView) && (
                <ParticipantsBTN
                // isMobile={isMobile} isTab={isTab} 
                />
              )}

              {((participantMode === participantModes.AGENT) || ( (participantMode === participantModes.SCREENSHARE) && (screenShareMode==='sharer') )) && (
                <>
                  {/* <ScreenShareModeBTN /> */}
                  {/* <EndBTN /> */}
                  {/* <EndMeetingButton /> */}
                  <LeaveBTN />
                </>
              )}
            </>
          )}
        {/* {participantMode !== participantModes.AGENT && <LeaveBTN />} */}
        {((participantMode === participantModes.CLIENT) || ((participantMode === participantModes.SCREENSHARE) && (screenShareMode==='viewer')) || (participantMode === participantModes.STEALTH)) && (
          <LeaveBTN />
        )}
      </div>

      {/* <div className="flex items-center justify-center">
        {(stealthModeClicked ||
          participantMode !== participantModes.STEALTH) && (
          <ChatBTN 
          // isMobile={isMobile} isTab={isTab} 
          />
        )}
        <ParticipantsBTN 
        // isMobile={isMobile} isTab={isTab} 
        />
      </div> */}
    </div>
  );
}

export const BottomBar = memo(BottomBarComponent);