<?php 
	//$token1 = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhcGlrZXkiOiI2NzFmZGQwYy1iZDc1LTQ0YzUtYjlmOC0xNTZiYThiZDMzNWMiLCJwZXJtaXNzaW9ucyI6WyJhbGxvd19qb2luIiwiYWxsb3dfbW9kIl0sImlhdCI6MTY3ODcwNzcxMiwiZXhwIjoxNjc4NzE4NTEyfQ.4xWedLkv6MB3WvJ5d6Dtv0P7Ksid28JVghY092VqruY';
	//$vidUrl = 'http://localhost:3001/videosdk/?mode=CLIENT&token='.$token;
	$mode = (($_REQUEST)?$_REQUEST['mode']:"" );
	$pid = (($_REQUEST)?$_REQUEST['pid']:"" );
	// $clegid = (($_REQUEST)?$_REQUEST['clegid']:"" );
	$redirectUrl = "https://www.iciciprulife.com/";
	$screenShareMode = (($_REQUEST)?$_REQUEST['screenShareMode']:"" );
	$JoinWithInteraction = (($_REQUEST)?$_REQUEST['JoinWithInteraction']:"" );

	// $roomId = "uyru-ctzz-81nb";
	$roomId = "1kke-rpy9-er38";
    // $roomId = "9fd2-df9i-c2rs";

	// $roomId = "19oe-0whm-kj8b";
	//$redirectUrl = "";

	$curl = curl_init("https://rcvautonew.ipru.co/api/videosdk/get-token/");
	
	curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);	
	curl_setopt($curl, CURLOPT_POST, true);
	//curl_setopt($curl, CURLOPT_POSTFIELDS,  json_encode($data));
	curl_setopt($curl, CURLOPT_HTTPHEADER, [
		'X-RapidAPI-Host: rcvautonew.ipru.co',
		'Content-Type: application/json'
	]);

	$token = str_replace('"', '', curl_exec($curl) );
	// echo "Token: ".$token; die;
	// $token = "";
	// $roomId = "";

	// $token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhcGlrZXkiOiI2NzFmZGQwYy1iZDc1LTQ0YzUtYjlmOC0xNTZiYThiZDMzNWMiLCJwZXJtaXNzaW9ucyI6WyJhbGxvd19qb2luIiwiYWxsb3dfbW9kIl0sImlhdCI6MTc1MTg3MzU3NSwiZXhwIjoxNzUxODg0Mzc1fQ.Q_rEs8fs_ifcYrGiB3nPm8b1rvhyksk6NNDeqpkqjCA";
	$token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJhcGlrZXkiOiI2NzFmZGQwYy1iZDc1LTQ0YzUtYjlmOC0xNTZiYThiZDMzNWMiLCJwZXJtaXNzaW9ucyI6WyJhbGxvd19qb2luIiwiYWxsb3dfbW9kIl0sImlhdCI6MTc5Njk2Njk0MSwiZXhwIjoxNzk2OTc3NzQxfQ.PLcBvE8eslaQodaM01AiKDTg4Dc2tUkKtK03NhRK7Q0";
	curl_close($curl);

	// uyru-ctzz-81nb
	// 19oe-0whm-kj8b
	// webphone/video/build_new/

	//$vidUrl = "http://localhost:3001/?mode=".$mode."&token=".$token."&roomid=npsm-q3go-8cc7&cname=".$clegid."&clegid=".$clegid."&title=Meeting Title"."&redirect_url=".$redirect_url;
	$vidUrl = "http://localhost:3001/?mode=".$mode."&token=".$token."&roomid=".$roomId."&pName=".$pid."&pid=".$pid."&title=Meeting Title&redirectUrl=".$redirectUrl."&screenShareMode=".$screenShareMode."&JoinWithInteraction=".$JoinWithInteraction;
	// $vidUrl = "http://192.168.173.250:3001/webphone/video/build_new/?mode=".$mode."&token=".$token."&roomid=19oe-0whm-kj8b&cname=".$clegid."&clegid=".$clegid."&title=Meeting Title"."&redirect_url=".$redirect_url;
	// echo $vidUrl; die; 
?>
<html>
	<head>
		<meta charset=""UTF-8 />
		<meta name="viewport" content="width=device-width, initial-scale=1.0" />
		<title>IPRU :: Virutal Branch</title>		
		<script type="text/javascript" src="js/jquery.min.js?v=v1.10331"></script>		
		<style>					
			    body{
					margin: 0; /* Remove default margin */
				}
				
				.bar {
					position: absolute;
					top: 20;
					left: 20;
					width: 40%;
					height: 40px;
					background-color: transparent;
				}	
				#rep {
					color: white;
				}
				#vc {
					position: absolute;
					top:0;
					left: 0;
					width: 100%;
					height: 100%;
					overflow:hidden;
					background:url(imgs/ipru_loader_final.gif) center center no-repeat;
					background-size: 300px 244px;
				}	
				#loadertext {
					position: fixed;
					left: 50%;
					top: 72%;
					display: block;
					font-size: 29px;
					font-weight: bold;
					transform: translate(-50%, 30%);										
					z-index: 1300;					
				}	
							
				#logo {
					position: absolute;
					top: 88%;          
					left: 1%;
					width: 15%;        
					max-width: 300px;  
					height: auto;      
					display: block;    
				}

				@media only screen and (max-width: 768px) {
					#loadertext {
						top: 65%;
						font-size: 20px;
					}
					#vc {
						background-size: 200px 162px;
					}
					#logo {		
						top: 90%;
						z-index:10;									
						/* width: 25%; */
					}
					/* #logo {
						left: -408;
						background-size: 280px 200px;
					} */
				}
		</style>
		<script>					
			function init() {
				$("#loadertext").hide();				
			}
			
			// function send_to_vidsdk(mess) {
				//const iframeWindow = document.getElementById('fr').contentWindow;
				//const iframeDocument = document.getElementById('fr').contentDocument;
				//const iframeHeading = iframeDocument.querySelector("h1");
				//iframeHeading.textContent = 'This has been changed';
				// var newmess = {
				// 	type: 'promo',
				// 	message: 'This is test message'
				// }
				
				// const event = new CustomEvent('infoGraph', { 
				// 	detail: { 
				// 		type: 'promo',
				// 		info: 'This is Test Message 2',
				// 		url: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
				// 	}
				// }); 
				// document.getElementById('fr').contentWindow.postMessage(event, "");
				
				// document.getElementById('videosdk-frame').contentWindow.postMessage(mess, "*");
			// }

			// window.addEventListener("message", function(event) {
				//if(message.origin.indexOf("domain2.local") > 0) {
				//if (event.origin == "http://localhost") {
					// type = event.data.type;	
					// if(type == "meetingjoined") {
					// 	send_to_vidsdk({
					// 		type: 'promographic',
					// 		info: '<h1>This is a Test Message</h2>',
					// 		//url: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
					// 		url: 'http://localhost:3000/videosdk_crux/imgs/Infographics.mp4'
					// 		// url: '/imgs/Infographics.mp4'
					// 	});
					// 	send_to_vidsdk({
					// 		type: 'virtualBG',
					// 		data: {
					// 			vbgUrl: 'http://localhost:3000/videosdk_crux/imgs/IPRU_AGENT_BG_1.jpeg'
					// 			// vbgUrl: 'https://cif.cruxvoice.in/webphone/images/IPRU_AGENT_BG_1.jpg'
					// 			// vbgUrl: '/imgs/IPRU_AGENT_BG_1.jpeg'								
					// 		}
					// 	});
					// }		
					
					// If we use window.parent.postMessage in react app.
					// if (event.data.type === "showNotification") {
					// 	suttle_notify_mini("Notification", event.data.message, "success");
					// }

					//If Camera icon is clicked in src/Participantview.js Line 225.
					if (event.data.type === "showCamNotification") {
						image_capture_icon_click(event.data.clegId);
					}

					// If Camera icon is clicked in src/Participantview.js Line 225.
					// if (event.data.type === "notify") {
					// 	join_button_click("Notification", event.data.clegId, "success");
					// }
					// console.log(event.data.info);
					//document.getElementById('rep').innerHTML = event.data.info;									
				//}
			// });

			// let other = null;
			// let features = 'menubar=yes,location=yes,resizable=yes,scrollbars=yes,status=yes,width=900';

			// document.getElementById('btnVid').addEventListener('click', (e)=>{
			// 	let url = '<?php echo $vidUrl ?>';	
			// 	let elem = document.getElementById("fr").src=url;	
			// 	let other = window.open(elem, '_blank');	
			// 	other.focus();							
			// });
			// function disableBeforeUnload() {
			// 	window.onbeforeunload = null;
			// }

			// function openVidsdk(vidUrl) {
			// 	//let url = '<?php //echo $vidUrl ?>';	
			// 	disableBeforeUnload();
			// 	let elem = document.getElementById("fr").src=vidUrl;	
			// 	let other = window.open(elem, '_blank');	
			// 	other.focus();
			// }	

			window.addEventListener("message", function(event) {
				// Optional: check origin
				// if (event.origin !== "http://localhost:3001") return;
				if (event.data.type === "suttle_notify_mini") {
					suttle_notify_mini(event.data.clegId);
				}
				if (event.data.type === "image_capture_icon_click") {					
					image_capture_icon_click(event.data.clegId);
				}
				if (event.data.type === "join_button_click") {
					join_button_click(event.data.clegId);
				}
				if (event.data.type === "leave_meeting_button_click") {
					leave_meeting_button_click(event.data.clegId);
				}				
				if (event.data.type === "end_meeting_button_click") {
					end_meeting_button_click(event.data.clegId);
				}
				
				if (event.data.type === "hide_logo") {
					console.log("1111111");
					// document.getElementById("logo").style.display = "none";
				}
				if (event.data.type === "show_logo") {
					console.log("222222");
					// document.getElementById("logo").style.display = "none";
				}				
			});
			
			window.suttle_notify_mini = function() {
				console.log("suttle_notify_mini function called from iframe!");
				alert("Function executed successfully!");
			};

			window.image_capture_icon_click = function(clegId) {
				console.log(clegId + " image_capture_icon_click function called from iframe!");
				//alert(clegid + " camera_notify_mini Function executed successfully!");
			};

			window.join_button_click = function(type, clegId, status) {
				console.log(clegId + " join_button_click function called from iframe!");
				// alert(msg+" join_button_click Function executed successfully!");
			};
			// CLient
			window.leave_meeting_button_click = function(clegId) {
				console.log(clegId + " leave_meeting_button_click function called from iframe!");
				// alert(msg+" join_button_click Function executed successfully!");
			};
			// Agent
			window.end_meeting_button_click = function(clegId) {
				console.log(clegId + " endmeeting_button_click function called from iframe!");
				// alert(msg+" join_button_click Function executed successfully!");
			};
			window.chat_button_click = function(clegId) {
				console.log("chat_button_click function called from iframe!");
				// alert(msg+" join_button_click Function executed successfully!");
			};
			window.chat_window_close = function(clegId) {
				console.log("chat_window_close function called from iframe!");
				// alert(msg+" join_button_click Function executed successfully!");
			};
		</script>
	</head>
	<body>
	
		<div id="vc">	
			<span id="loadertext">Almost there .....</span>
			<iframe 
				id="videosdk-frame" 
				src="<?php echo $vidUrl; ?>" 
				width="100%" 
				height="100%" 
				allow="camera *; microphone *; fullscreen; display-capture; encrypted-media; midi; encrypted-media " 
				style="border: 0px;"
				onload="init()"
				>
			</iframe>
			<!-- <div id="logo"></div> -->			
			<img id="logo" src="imgs/CDPL_TM_Logo.png" alt="">
		</div>
		
	</body>
</html>