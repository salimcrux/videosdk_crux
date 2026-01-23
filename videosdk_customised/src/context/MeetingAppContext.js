import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { VirtualBackgroundProcessor } from "@videosdk.live/videosdk-media-processor-web";
import { participantModes } from "../utils/common";
import getConfig from "../config";

// Context creation
export const MeetingAppContext = createContext();
export const useMeetingAppContext = () => useContext(MeetingAppContext);

export const MeetingAppProvider = ({
  children,
  selectedMic,
  initialMicOn,
  initialWebcamOn,
  topbarEnabled,
  participantMode,
  clegId,
  BgUrl,
  meetingTitle,
}) => {
  // 🔊 Device & Permissions
  const [selectedMicDevice, setSelectedMicDevice] = useState({ id: null, label: null });
  const [selectedWebcamDevice, setSelectedWebcamDevice] = useState({ id: null, label: null });
  const [selectedSpeaker, setSelectedSpeaker] = useState({ id: null, label: null });

  const [isCameraPermissionAllowed, setIsCameraPermissionAllowed] = useState(null);
  const [isMicrophonePermissionAllowed, setIsMicrophonePermissionAllowed] = useState(null);

  // 🧭 UI / Layout
  const [sideBarMode, setSideBarMode] = useState(null);
  const [pipMode, setPipMode] = useState(false);
  const [isLandscape, setIsLandscape] = useState(null);

  // 👤 Participant Info
  const [participantId, setParticipantId] = useState(clegId);
  const [meetingMode, setMeetingMode] = useState(null);
  const [participantLeftReason, setParticipantLeftReason] = useState(null);
  const [raisedHandsParticipants, setRaisedHandsParticipants] = useState([]);
  const [stealthModeClicked, setStealthModeClicked] = useState(false);
  const [stealthParticipantArr, setStealthParticipantArr] = useState([]);
  const [whisperModeParticipantId, setWhisperModeParticipantId] = useState(null);

  const selectedWebcamRef = useRef(null)

  // 🎥 Virtual Background / Agent Mode
  const isAgent = participantMode && participantMode !== participantModes.CLIENT;
  const [useVirtualBackground, setUseVirtualBackground] = useState(isAgent);
  const videoProcessor = new VirtualBackgroundProcessor();

  // 🎨 Config / Branding
  const [vbgUrl, setVbgUrl] = useState(null);
  const [saveImgUrl, setSaveImgUrl] = useState(null);
  const [promoText, setPromoText] = useState("");
  const [promoUrl, setPromoUrl] = useState("");
  const [AllowRaiseHand, setAllowRaiseHand] = useState("");
  const [AllowScreenShare, setAllowScreenShare] = useState("");
  const [ParticipantPanelView, setParticipantPanelView] = useState("");
  const [skipJoinScreen, setSkipJoinScreen] = useState("");
  const [testUrl, setTestUrl] = useState("");
  const [canToggleRemoteMic, setcanToggleRemoteMic] = useState("");
  const [canToggleRemoteCam, setcanToggleRemoteCam] = useState("");
  const [canChangeSelfResolution, setcanChangeSelfResolution] = useState("");
  const [canChangeRemoteResolution, setcanChangeRemoteResolution] = useState("");
  const [camAllowed, setcamAllowed] = useState("");
  const [micAllowed, setmicAllowed] = useState("");
  const [camMandatory, setcamMandatory] = useState("");
  const [micMandatory, setmicMandatory] = useState("");
  const [screenShareMode, setscreenShareMode] = useState("");

  useEffect(() => {
    const config = getConfig();
    setVbgUrl(config.vbgUrl);
    setSaveImgUrl(config.captureImgSubmitApi);
    setPromoUrl(config.promoUrl);
    setPromoText(config.promoText);
    setAllowRaiseHand(
      typeof config.AllowRaiseHand !== 'undefined'
        ? config.AllowRaiseHand === false || config.AllowRaiseHand === "false" || config.AllowRaiseHand === ""
          ? false
          : true
        : true
    );
    setAllowScreenShare(
      typeof config.AllowScreenShare !== 'undefined'
        ? config.AllowScreenShare === false || config.AllowScreenShare === "false" || config.AllowScreenShare === ""
          ? false
          : true
        : true
    );
    setscreenShareMode(
      typeof config.screenShareMode !== 'undefined'
        ? config.screenShareMode === "sharer" || config.screenShareMode === "viewer" 
          ? config.screenShareMode
          : false
        : false
    );
    setParticipantPanelView(
      typeof config.ParticipantPanelView !== 'undefined'
        ? config.ParticipantPanelView === false || config.ParticipantPanelView === "false" || config.ParticipantPanelView === ""
          ? false
          : true
        : true
    );
    setSkipJoinScreen(config.skipJoinScreen);
    setTestUrl(config.testUrl);
    setcanToggleRemoteMic(
      typeof getConfig().canToggleRemoteMic !== 'undefined'
        ? getConfig().canToggleRemoteMic === false || 
        getConfig().canToggleRemoteMic === "false" ||
        getConfig().canToggleRemoteMic === ""
          ? false
          : true
        : true
    );    
    setcanToggleRemoteCam(
      typeof getConfig().canToggleRemoteCam !== 'undefined'
        ? getConfig().canToggleRemoteCam === false || 
        getConfig().canToggleRemoteCam === "false" ||
        getConfig().canToggleRemoteCam === ""
          ? false
          : true
        : true
    );
    setcanChangeSelfResolution(
      typeof getConfig().canChangeSelfResolution !== 'undefined'
        ? getConfig().canChangeSelfResolution === false || 
        getConfig().canChangeSelfResolution === "false" ||
        getConfig().canChangeSelfResolution === ""
          ? false
          : true
        : true
    );
    setcanChangeRemoteResolution(
      typeof getConfig().canChangeRemoteResolution !== 'undefined'
        ? getConfig().canChangeRemoteResolution === false || 
        getConfig().canChangeRemoteResolution === "false" ||
        getConfig().canChangeRemoteResolution === ""
          ? false
          : true
        : true
    );
    setcamAllowed(
      typeof getConfig().camAllowed !== 'undefined'
        ? getConfig().camAllowed === false || 
        getConfig().camAllowed === "false" ||
        getConfig().camAllowed === ""
          ? false
          : true
        : true
    );
    setmicAllowed(
      typeof getConfig().micAllowed !== 'undefined'
        ? getConfig().micAllowed === false || 
        getConfig().micAllowed === "false" ||
        getConfig().micAllowed === ""
          ? false
          : true
        : true
    );
    setcamMandatory(
      typeof getConfig().camMandatory !== 'undefined'
        ? getConfig().camMandatory === false || 
        getConfig().camMandatory === "false" ||
        getConfig().camMandatory === ""
          ? false
          : true
        : true
    );
    setmicMandatory(
      typeof getConfig().micMandatory !== 'undefined'
        ? getConfig().micMandatory === false || 
        getConfig().micMandatory === "false" ||
        getConfig().micMandatory === ""
          ? false
          : true
        : true
    );
  }, []);

  useEffect(() => {
    selectedWebcamRef.current = selectedWebcamDevice
  },[selectedWebcamDevice])

  return (
    <MeetingAppContext.Provider
      value={{
        // 🎤 Devices & Permissions
        selectedMicDevice,
        setSelectedMicDevice,
        selectedWebcamDevice,
        setSelectedWebcamDevice,
        selectedSpeaker,
        setSelectedSpeaker,
        isCameraPermissionAllowed,
        setIsCameraPermissionAllowed,
        isMicrophonePermissionAllowed,
        setIsMicrophonePermissionAllowed,
        selectedWebcamRef,

        // 🧭 UI & Layout
        sideBarMode,
        setSideBarMode,
        pipMode,
        setPipMode,
        isLandscape,
        setIsLandscape,

        // 👤 Participant State
        participantId,
        setParticipantId,
        meetingMode,
        setMeetingMode,
        participantLeftReason,
        setParticipantLeftReason,
        raisedHandsParticipants,
        setRaisedHandsParticipants,
        stealthModeClicked,
        setStealthModeClicked,
        stealthParticipantArr,
        setStealthParticipantArr,
        whisperModeParticipantId,
        setWhisperModeParticipantId,

        // 🧠 Video/Agent Features
        useVirtualBackground,
        setUseVirtualBackground,
        videoProcessor,

        // 🎨 Config / UI Flags
        vbgUrl,
        setVbgUrl,
        saveImgUrl,
        promoText,
        setPromoText,
        promoUrl,
        setPromoUrl,
        AllowRaiseHand,
        AllowScreenShare,
        ParticipantPanelView,
        skipJoinScreen,
        testUrl,
        canToggleRemoteMic,
        canToggleRemoteCam,
        canChangeSelfResolution,
        canChangeRemoteResolution,
        camAllowed,
        micAllowed,
        camMandatory,
        micMandatory,
        screenShareMode,

        // ⚙️ Initial Join Settings
        initialMicOn,
        initialWebcamOn,
        participantMode,
        BgUrl,
        topbarEnabled,

        // 🎛️ Capability Flags
        allowedVirtualBackground: isAgent,
        maintainVideoAspectRatio: isAgent,
        maintainLandscapeVideoAspectRatio: true,
        canRemoveOtherParticipant: isAgent,
      }}
    >
      {children}
    </MeetingAppContext.Provider>
  );
};
