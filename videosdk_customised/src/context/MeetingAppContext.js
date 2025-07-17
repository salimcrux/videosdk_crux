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
  const [clientRaiseHandBtn, setClientRaiseHandBtn] = useState("");
  const [clientScreenShareBtn, setClientScreenShareBtn] = useState("");
  const [clientParticipantsBtn, setClientParticipantsBtn] = useState("");
  const [skipJoinScreen, setSkipJoinScreen] = useState("");
  const [testUrl, setTestUrl] = useState("");

  useEffect(() => {
    const config = getConfig();
    setVbgUrl(config.vbgUrl);
    setSaveImgUrl(config.captureImgSubmitApi);
    setPromoUrl(config.promoUrl);
    setPromoText(config.promoText);
    setClientRaiseHandBtn(config.clientRaiseHandBtn);
    setClientScreenShareBtn(config.clientScreenShareBtn);
    setClientParticipantsBtn(config.clientParticipantsBtn);
    setSkipJoinScreen(config.skipJoinScreen);
    setTestUrl(config.testUrl);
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
        clientRaiseHandBtn,
        clientScreenShareBtn,
        clientParticipantsBtn,
        skipJoinScreen,
        testUrl,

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
