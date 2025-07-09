import { createContext, useContext, useState, useEffect } from "react";
import { VirtualBackgroundProcessor } from "@videosdk.live/videosdk-media-processor-web";
import { participantModes } from "../utils/common";
import getConfig from "../config";

export const MeetingAppContext = createContext();
export const useMeetingAppContext = () => useContext(MeetingAppContext);

export const MeetingAppProvider = ({
  children,
  selectedMic,
  selectedWebcam,
  initialMicOn,
  initialWebcamOn,
  topbarEnabled,
  participantMode,
  clegId,
  BgUrl,
}) => {
  const [participantId, setparticipantId] = useState(clegId);
  const [sideBarMode, setSideBarMode] = useState(null);

  const [selectedWebcamDevice, setSelectedWebcamDevice] = useState({
    ...selectedWebcam,
    facingMode: "front", // ✅ Default to front cam
  });

  const [selectedMicDevice, setSelectedMicDevice] = useState(selectedMic);
  const [raisedHandsParticipants, setRaisedHandsParticipants] = useState([]);
  const [useVirtualBackground, setUseVirtualBackground] = useState(
    participantMode !== participantModes.CLIENT
  );
  const [participantLeftReason, setParticipantLeftReason] = useState(null);
  const [stealthModeClicked, setStealthModeClicked] = useState(false);
  const [whisperModeParticipantId, setWhisperModeParticipantId] = useState(null);
  const [stealthParticipantArr, setStealthParticipantArr] = useState([]);
  const [meetingMode, setMeetingMode] = useState(null);
  const [isLandscape, setIsLandscape] = useState(null);

  const videoProcessor = new VirtualBackgroundProcessor();
  const isAgent = !!participantMode && participantMode !== participantModes.CLIENT;

  const [vbgUrl, setVbgUrl] = useState(null);
  const [saveImgUrl, setSaveImgUrl] = useState(null);
  const [promoText, setPromoText] = useState("");
  const [promoUrl, setPromoUrl] = useState("");
  const [clientRaiseHandBtn, setClientRaiseHandBtn] = useState("");
  const [clientScreenShareBtn, setClientScreenShareBtn] = useState("");
  const [clientParticipantsBtn, setClientParticipantsBtn] = useState("");
  const [skipJoinScreen, setskipJoinScreen] = useState("");
  const [testUrl, settestUrl] = useState("");

  useEffect(() => {
    setVbgUrl(getConfig().vbgUrl);
    // setSaveImgUrl(getConfig().saveImgUrl);
    setSaveImgUrl(getConfig().captureImgSubmitApi);
    setPromoUrl(getConfig().promoUrl);
    setPromoText(getConfig().promoText);
    setClientRaiseHandBtn(getConfig().clientRaiseHandBtn);
    setClientScreenShareBtn(getConfig().clientScreenShareBtn);
    setClientParticipantsBtn(getConfig().clientParticipantsBtn);
    setskipJoinScreen(getConfig().skipJoinScreen);
  }, []);

  return (
    <MeetingAppContext.Provider
      value={{
        initialMicOn,
        initialWebcamOn,
        participantMode,

        allowedVirtualBackground: isAgent,
        maintainVideoAspectRatio: isAgent,
        maintainLandscapeVideoAspectRatio: true,
        canRemoveOtherParticipant: isAgent,

        // states
        sideBarMode,
        selectedWebcamDevice,
        selectedMicDevice,
        raisedHandsParticipants,
        useVirtualBackground,
        isLandscape,
        participantLeftReason,
        meetingMode,
        stealthParticipantArr,
        stealthModeClicked,
        whisperModeParticipantId,
        vbgUrl,
        promoText,
        promoUrl,
        participantId,
        BgUrl,
        saveImgUrl,
        clientRaiseHandBtn,
        clientScreenShareBtn,
        clientParticipantsBtn,        


        // setters
        setSideBarMode,
        setSelectedMicDevice,
        setSelectedWebcamDevice,
        setRaisedHandsParticipants,
        setUseVirtualBackground,
        setIsLandscape,
        setParticipantLeftReason,
        setMeetingMode,
        setStealthParticipantArr,
        setStealthModeClicked,
        setWhisperModeParticipantId,
        setVbgUrl,
        setPromoUrl,
        setPromoText,

        videoProcessor,
      }}
    >
      {children}
    </MeetingAppContext.Provider>
  );
};