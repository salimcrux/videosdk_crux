import ReactPlayer from "react-player";

// export function PromoInfographic({title, url}) {
 
//   return (
        
//     // <div className={`h-full w-full bg-gray-750 relative overflow-hidden rounded-lg video-cover`} >
//     <div className={`h-full w-full bg-gray-750 relative overflow-hidden rounded-lg`} >
                         
//         <ReactPlayer
          
//           //
//           playsinline // very very imp prop
//           playIcon={<></>}
//           //
//           pip={false}
//           light={false}
//           controls={false}
//           muted={true}
//           playing={true}        
//           //
//           url={(url)?url:"https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
//           //
//           // height={"100%"}
//           // width={"100%"}
//           // max-width= {'100%'}
//           width={'auto'}
//           height= {'auto'}
//           onError={(err) => {
//             console.log(err, "participant video error");
//           }}
//         />
//     {/* <video
//   playsInline // equivalent to playsinline
//   muted
//   autoPlay // equivalent to playing={true}
//   style={{
//     width: 'auto',
//     height: 'auto',
//     maxWidth: '100%'
//   }}
//   onError={(err) => {
//     console.log(err, "participant video error");
//   }}
// >
//   <source 
//     src={url || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"} 
//     type="video/mp4" 
//   />
//   Your browser does not support the video tag.
// </video> */}
//         <h1 className={'text-white text-center leading-10'}>
//         <div dangerouslySetInnerHTML={ { __html: (title)?title:"<h1>Welcome !</h1>"}} />
//           {/* { (title)?title:"<h1>Welcome !</h1>" } */}
//         </h1>
//     </div>
//   );
// }
import React from 'react';

export function PromoInfographic({ title, url }) { 
  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg bg-gray-750">
      {/* Wrapper div for maintaining aspect ratio and cover fit */}
      <div className="absolute inset-0">
        <ReactPlayer
          playsinline
          playIcon={<></>}
          pip={false}
          light={false}
          controls={false}
          muted={true}
          playing={true}
          // url={url || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
          url={url}          
          width="100%"
          height="100%"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            objectFit: 'cover'
          }}
          config={{
            file: {
              attributes: {
                style: {
                  width: '100%',
                  height: '80%',
                  objectFit: 'contain'
                }
              }
            }
          }}
          onError={(err) => {
            console.log(err, "participant video error");
          }}
        />
      </div>

      {/* Title overlay */}
      <div className="relative z-10 w-full h-full flex items-end justify-center">
        <h1 className="text-white text-center leading-10">
          <div
            dangerouslySetInnerHTML={{
              __html: title || "<h1>Welcome !</h1>"
            }}
          />
        </h1>
      </div>
    </div>
  );
}

export default PromoInfographic;
