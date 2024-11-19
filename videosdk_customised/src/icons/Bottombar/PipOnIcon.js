import React from "react";

function PipOnIcon({ isPipModeOn, ...props }) {

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24" 
      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      {...props}
    >
      <mask
        id="mask0_27_262"
        style={{ maskType: "alpha" }}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
      </mask>
      <g mask="url(#mask0_27_262)">   
        {isPipModeOn ? (  
          <>
          <rect x="1" y="0" width="8" height="8" fill="currentColor" />        
          <rect x="16" y="0" width="8" height="8" fill="currentColor" />        
          <rect x="1" y="15" width="8" height="8" fill="currentColor" />        
          <rect x="16" y="15" width="8" height="8" fill="currentColor" />  
          </>            
        ) : (
          // SVG for "off" state
          <>            
            <path d="M4 4 H16 V8 M20 8 V20 H4 V4" />  
            <path d="M10 14 L16 8 M16 8 L13 8 M16 8 L16 11" />             
          </>
        )}  
      </g>
    </svg>
  );
}

export default PipOnIcon;