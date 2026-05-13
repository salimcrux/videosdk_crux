import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { Cropper } from "react-cropper";
import "cropperjs/dist/cropper.css";
import { useMeetingAppContext } from "../context/MeetingAppContext"; 
//import { useParticipant } from "@videosdk.live/react-sdk"; 
import getConfig from "../config";  // Salim

const ImageCapturePreviewDialog = ({ image, open, setOpen, participantId, portrait }) => {

  const { saveImgUrl, setSaveImgUrl } = useMeetingAppContext();
  //const {participantId} = useParticipant(participantId);

  const canvasRef = useRef();

  const cropperRef = useRef(null);
  const [tooltip, setTooltip] = useState({ show: false, x: 0, y: 0 });

  const [drawComplete, setDrawComplete] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);

// ***** added by Salim **************************//  
  const cropperHeight = portrait ? "70vh" : "50vh"; // New
  const [buttonColor, setButtonColor] = useState("bg-transparent");
  const [buttonEnabled, setButtonEnabled] = useState(false);
  const handleColorChange = () => { 
    setButtonColor("bg-green-800"); // Change this to your desired color
    setButtonEnabled(true);        // Enable the "Upload" button
    console.log(buttonColor);
  };
  const handleButtonDisabled = () => { 
    setButtonColor("bg-transparent"); 
    setButtonEnabled(false);
  };

  useEffect(() => {
    //console.log("buttonColor updated:", buttonColor);
  }, [buttonColor, buttonEnabled]);

  let url = new URL(window.location.href);
  let searchParams = new URLSearchParams(url.search);
  //const clegId = metaData.clegId;
  // const clegId = searchParams.get("clegid");  
  // const title = searchParams.get("title");
  // const roomid = searchParams.get("roomid");

  const clegId = participantId;
  // const clegId = getConfig().pid;
  const title = getConfig().title;
  const roomid = getConfig().roomId;
// ***********************************************//

  // useEffect(() => {
  //   if (open && image) {
  //     let canvas = canvasRef.current;

  //     if (canvas) {
  //       canvas.width = image.width;
  //       canvas.height = image.height;

  //       let ratio = 16 / 9;
        
  //       let x = (canvas.width - image.width * ratio) / 2;
  //       let y = (canvas.height - image.height * ratio) / 2;    
            
  //       canvas.getContext("2d").clearRect(0, 0, x / 2, y / 2);
  //       canvas.getContext("2d").drawImage(image, 0, 0);
  //       canvas.getContext("2d", { willReadFrequently: true });

  //       var url = canvas.toDataURL("image/png");

  //       setImageSrc(url);
  //       //console.log("Base64 Image Data:", base64ImageData);

  //       setDrawComplete(true);
  //     }
  //   }
  // }, [image, canvasRef.current]);

// NEW CODE
useEffect(() => {
  if (open && image) {
    // const canvas = canvasRef.current;

// const videoRef = useRef(null);
// const video = videoRef.current;
// canvas.width = video.videoWidth;
// canvas.height = video.videoHeight;

    // if (!canvas) return;

    // const ctx = canvas.getContext("2d");

    // const imgWidth = image.width;
    // const imgHeight = image.height;

    // // Keep original bitmap resolution
    // canvas.width = imgWidth;
    // canvas.height = imgHeight;

    // console.log("imagecaptureDialog 1: "+image.width, image.height);

    // ctx.clearRect(0, 0, imgWidth, imgHeight);
    // // ctx.clearRect(0, 0, canvas.width, canvas.height);

    // // draw current frame
    // ctx.drawImage(image, 0, 0, imgWidth, imgHeight);

    // // convert to image
    // const url = canvas.toDataURL("image/png");
    // setImageSrc(url);
    
    setImageSrc(image);
    
    setDrawComplete(true);
    // console.log("imagecaptureDialog 2: "+image.width, image.height);
  }
}, [image, open]);



  useEffect(() => {
    if (!open) {
      setDrawComplete(false);
    }
  }, [open]);
  
  const [cropData, setCropData] = useState("#");
  const [cropper, setCropper] = useState();
  const [cropButtonClicked, setCropButtonClicked] = useState(false);

  // ************ Added by Salim ****************
  //const [showTooltip, setShowTooltip] = useState(false);
  const handleDoubleClick = (event) => {
    if (!cropper) return;
    const cropBoxData = cropper.getCropBoxData(); // Get crop box position & size
    const containerData = cropper.getContainerData(); // Get container (image) size
    // Get the bounding rectangle of the Cropper container
    const cropperContainer = cropperRef.current.getBoundingClientRect();

    // Get click position relative to the Cropper container
    const clickX = event.clientX - cropperContainer.left;
    const clickY = event.clientY - cropperContainer.top;

    //console.log(clickX+'-'+clickY);
    if (
      clickX >= cropBoxData.left &&
      clickX <= cropBoxData.left + cropBoxData.width &&
      clickY >= cropBoxData.top &&
      clickY <= cropBoxData.top + cropBoxData.height
    ) {
      // console.log("DbleClicked");
      setCropButtonClicked(true);
      getCropData();
      handleColorChange();
    }
  };

  const handleMouseMove = (event) => {
    if (!cropperRef.current || !cropper) return;

    const cropBoxData = cropper.getCropBoxData(); // Get crop box position & size
    //const containerData = cropper.getContainerData(); // Get container (image) size
    // Get the bounding rectangle of the Cropper container
    const cropperContainer = cropperRef.current.getBoundingClientRect();

    const originalEvent = event.detail?.originalEvent || event.nativeEvent;
    if (!originalEvent) return;

    // Get click position relative to the Cropper container
    const clickX = originalEvent.clientX - cropperContainer.left;
    const clickY = originalEvent.clientY - cropperContainer.top;
  
    // console.log("originalEvent.ClientX: "+event.clientX);
    // console.log("originalEvent.ClientY: "+event.clientY);
    // console.log("cropperContainer.left: "+cropperContainer.left);
    // console.log("cropperContainer.top: "+cropperContainer.top);
    // console.log("clickX: "+clickX);
    // console.log("clickY: "+clickY);
    // console.log("cropBoxData.left: " +cropBoxData.left);
    // console.log("cropBoxData.width: " +cropBoxData.width);

    // console.log("clickX: "+clickX);
    // console.log(+cropBoxData.left + +cropBoxData.width); 

    if (
      clickX >= +cropBoxData.left+10 &&
      clickX <= +cropBoxData.left+10 + +cropBoxData.width && 
      clickY >= +cropBoxData.top+5 &&
      clickY <= +cropBoxData.top-5 + +cropBoxData.height
    ) {
      const isMobile = window.innerWidth <= 768;
      setTooltip({
        show: true,
        // x: clickX + 250, // Slightly right of cursor
        // y: clickY - 10, // Slightly above cursor
        // x: 40,
        // y: 3,
        x: isMobile ? 35 : 40,
        y: isMobile ? 3 : 3
      });
    } else {
      // console.log("Mouse Out");
      setTooltip({ show: false, x: 0, y: 0 });
    }
  };  

  // *************************************************** //

  const getCropData = () => {
    if (typeof cropper !== "undefined") {
      setCropData(cropper.getCroppedCanvas().toDataURL());
    }
  };

  const saveBase64AsFile = (base64Data) => {
    const data = {
      pid: clegId,
      // clegid: participantId,      
      title: title,   
      roomid: roomid,   
      //image: base64Data.split(',')[1], // Get the base64 encoded part of the image
      image: base64Data
    };
    try {
      console.log("SaveImgUrl: "+ saveImgUrl);
      fetch(saveImgUrl, {       
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json' 
        },
        body: JSON.stringify(data)        
      }).then((resp) => {        
        return resp.json();
      }).then((json) => {
        console.log(json);
        if (json.status == 'success') {
          if (typeof window.parent.suttle_notify_mini === 'function') {
              window.parent.suttle_notify_mini("Image uploaded successfully","upload","green");
          }          
          // window.parent.postMessage({ type: "suttle_notify_mini", message: "Saved!" }, "http://localhost:3000");
        } else {
          window.parent.suttle_notify_mini("Image upload failed","upload","red");
          //window.parent.postMessage({ type: "suttle_notify_mini", message: "Failed!" }, "http://localhost:3000");
        }
      });
    } catch (error) {
      console.error('Error:', error);
    }
  }

  return (
    <>
      <Transition appear show={open} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={() => {}}>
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

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center  text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                {/* <Dialog.Panel className="w-9/12 h-5/6 transform relative overflow-hidden rounded bg-gray-750 p-4 text-left align-middle flex flex-col items-center shadow-xl transition-all"> */}
                <Dialog.Panel className="w-full sm:w-11/12 md:w-9/12 lg:w-8/12 xl:w-6/12 h-full sm:h-5/6 md:h-4/5 lg:h-3/4 xl:h-2/3 transform relative overflow-hidden rounded-xl sm:rounded-xl md:rounded-xl bg-gray-750 p-4 text-left align-middle flex flex-col items-center shadow-xl transition-all opacity-100 scale-100">
                  {!cropButtonClicked && (
                    <Dialog.Title className="text-base font-medium  text-white w-full ">
                      Preview
                    </Dialog.Title>
                  )}
                  {cropButtonClicked && (
                    <Dialog.Title className="text-base font-medium  text-white w-full ">
                      After Crop Image
                    </Dialog.Title>
                  )}

                 {!cropButtonClicked &&  (                  
                  // <div className="flex mt-2 mr-4">
                  // New
                  <div className="flex justify-center items-center mt-2 mr-4">
                    <canvas
                      ref={canvasRef}
                      id="previewCanvas"
                      className="object-contain h-1/2 w-1/2"
                      style={{display : "none"}}
                    />

                    <div ref={cropperRef} onDoubleClick={handleDoubleClick} 
                      //onMouseMove ={handleCropMove}
                      style={{ display: "inline-block" }}
                      onMouseMove={handleMouseMove}
                      //onMouseOut={handleMouseOut}
                      >
                      <Cropper                      
                        className="ml-4"
                        // className="mt-4 max-h-[60vh] w-auto" // New
                        // style={{ height: 400, width: "100%" }}
                        // style={{ height: 400, width: "100%", objectFit: "contain", marginLeft: 0, marginTop: "1rem" }}
                        style={{ maxHeight: cropperHeight, width: "auto" }} // New
                        aspectRatio={NaN} // New
                        zoomTo={0.5}
                        initialAspectRatio={1}
                        preview=".img-preview"
                        src={imageSrc}
                        viewMode={1}
                        minCropBoxHeight={10}
                        minCropBoxWidth={10}
                        background={false}
                        responsive={true}
                        autoCropArea={1}
                        checkOrientation={false} // https://github.com/fengyuanchen/cropperjs/issues/671
                        onInitialized={(instance) => {
                          setCropper(instance);
                        }}
                        guides={true}
                        crossorigin="anonymous"
                        //onDoubleClick={handleDoubleClick}
                        //onCropMove ={handleCropMove}
                        //onMouseOver={handleMouseOver}
                        //onMouseOut={handleMouseOut}
                      />                       

                      {/* Tooltip - Display on selected crop area */} 
                      {tooltip.show && (                        
                        <div id='tooltip'
                          style={{
                            position: "absolute",
                            left: `${tooltip.x}%`,
                            top: `${tooltip.y}%`,
                            // top: '0px',
                            // left: '0px',
                            backgroundColor: "black",
                            color: "white",
                            padding: "5px 10px",
                            borderRadius: "5px",
                            fontSize: "12px",
                            //transform: "translateX(-150%)", // Center horizontally
                          }}
                        >
                          Double click to finalize
                        </div>
                      )}
                    </div>
                  </div>                  
                 )}                

                 {!cropButtonClicked && (
                  <div className="flex items-end justify-end w-full mt-3">
                    {/* <button
                      className="bg-white text-black px-3 py-2 rounded"
                      style={{ float: "right" }}
                      onClick={() => {
                        setCropButtonClicked(true);
                        getCropData();
                        handleColorChange();
                      }}
                    >
                      Crop Image
                    </button> */}
                  </div>
                 )}                  

                  {/* {cropData && cropButtonClicked && (
                  <div className="flex flex-col w-full">
                  <span className="text-white font-semibold">
                    After Crop Image
                  </span>
                  <img
                    className="object-scale-down mt-3"
                    style={{ height: '500px', width: '700px' }}
                    src={cropData}
                    alt="cropped"
                  />
                  </div>
                  )} */}

                  {cropData && cropButtonClicked && (
                    // <div className="flex flex-col w-full items-center mt-3"></div>
                    <div className="flex flex-col w-full items-center mt-0">
                      {/* <span className="text-white font-semibold">
                        After Crop Image
                      </span> */}
                      <img
                        // className="object-contain mt-3"
                        className="object-contain mt-0"
                        style={{ maxHeight: '200px', maxWidth: '700px', width: '100%' }}
                        src={cropData}
                        alt="cropped"
                      />
                    </div>
                  )}
                  {!drawComplete && (
                    <p className="absolute text-white  h-full w-full text-center">
                      Loading Preview...
                    </p>
                  )}
                  <div className="mt-6 flex w-full  justify-end gap-5">
                    <div className="flex space-x-2">
                    {cropData && cropButtonClicked && (
                      <button
                        type="button"
                        className="rounded border border-white bg-transparent px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                        onClick={() => {
                          handleButtonDisabled();
                          setCropButtonClicked(false);
                        }}
                      >
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      className="rounded border border-white bg-transparent px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                      onClick={() => {
                        handleButtonDisabled();
                        setOpen(false);
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!buttonEnabled}
                      className={`rounded border border-white ${buttonColor} px-4 py-2 text-sm font-medium text-white hover:bg-gray-700`}
                      onClick={() => {
                        saveBase64AsFile(cropData);
                        setOpen(false);
                      }}
                    >
                      Upload
                    </button>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
};

export default ImageCapturePreviewDialog;