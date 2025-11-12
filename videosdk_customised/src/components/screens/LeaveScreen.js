export function LeaveScreen({ setIsMeetingLeft, isMeetingLeft, RedirectUrl, TargetWindow }) {
  setIsMeetingLeft(true);
  console.log("Leave Screen isMeetingLeft: "+isMeetingLeft);
  if (isMeetingLeft && RedirectUrl) {
    if(TargetWindow === "top") {
      window.top.location.href = RedirectUrl;
    } else {
      window.location.href = RedirectUrl;
    }
  } else {
    return (
      <div className="bg-white h-screen flex flex-col flex-1 items-center justify-center">
        <h1 className="text-black text-4xl">You left the meeting!</h1>
        <div className="mt-12">
          <button
            className="`w-full bg-purple-350 text-white px-16 py-3 rounded-lg text-sm"
            onClick={() => {
              setIsMeetingLeft(false);
            }}
          >
            Rejoin the Meeting
          </button>
        </div>
      </div>
    );
  }
}
