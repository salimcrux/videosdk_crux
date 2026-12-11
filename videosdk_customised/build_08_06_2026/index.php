<?php
        session_start();
        $conf = json_decode(file_get_contents('config.json'), true);        
?>
<!doctype html>
<html lang="en">
        <head>
                <meta charset="utf-8"/>
                <meta name="viewport" content="width=device-width,initial-scale=1"/>
                <meta name="theme-color" content="#000000"/>
                <link rel="manifest" href="./manifest.json"/>
                <title>CruxVideo</title>
                <script>

                        function parseBoolean(str) {
                                return typeof str === 'string' && str.toLowerCase() === 'true';
                        }

                        const params = new URLSearchParams(window.location.search);

                        window.APP_CONFIG={
                                mode: params.get('mode'),
                                token: params.get('token'),
                                roomId: params.get('roomid'),
                                title: params.get('title'),
                                pName: params.get('pname'),
                                pid: params.get('pid'),
                                redirectUrl: (params.has('redirecturl') ? params.get('redirecturl'):''),
                                vbgUrl:(params.has('videobg') ? params.get('videobg'):''),
                                captureImgSubmitApi:(params.has('imgcaptureapi') ? params.get('imgcaptureapi'):''),
                                promoUrl:(params.has('promourl') ? params.get('promourl'):''),
                                promoText:(params.has('promotext') ? params.get('promotext'):''),
                                AllowRaiseHand:(params.has('raisehand') ? parseBoolean(params.get('raisehand')):false),
                                AllowChat:(params.has('chat') ? parseBoolean(params.get('chat')):true),
                                ParticipantPanelView:(params.has('participantbtn') ? parseBoolean(params.get('participantbtn')):true),
                                AllowScreenShare: (params.has('screenshare') ? parseBoolean(params.get('screenshare')):(params.get('mode')=='AGENT'?true:false)),
                                JoinWithInteraction: (params.has('joinwithinteraction') ? parseBoolean(params.get('joinwithinteraction')):(params.get('mode')=='AGENT'?false:true)),
                                canToggleRemoteMic: (params.has('canToggleRemoteMic') ? parseBoolean(params.get('canToggleRemoteMic')):(params.get('mode')=='AGENT'?true:false)),
                                canToggleRemoteCam: (params.has('canToggleRemoteCam') ? parseBoolean(params.get('canToggleRemoteCam')):(params.get('mode')=='AGENT'?true:false)),
                                canChangeSelfResolution: (params.has('canChangeSelfResolution') ? parseBoolean(params.get('canChangeSelfResolution')):true),
                                canChangeRemoteResolution: (params.has('canChangeRemoteResolution') ? parseBoolean(params.get('canChangeRemoteResolution')):(params.get('mode')=='AGENT'?true:false)),
                                targetWindow: (params.has('targetredirectwindow') ? params.get('targetredirectwindow'):'self'),                               
                                camAllowed: (params.has('camAllowed') ? parseBoolean(params.get('camAllowed')):(params.get('mode')=='AGENT'?true:false)),                               
                                micAllowed: (params.has('micAllowed') ? parseBoolean(params.get('micAllowed')):(params.get('mode')=='AGENT'?true:false)), 
                                camMandatory: (params.has('camMandatory') ? parseBoolean(params.get('camMandatory')):(params.get('mode')=='AGENT'?true:false)),                               
                                micMandatory: (params.has('micMandatory') ? parseBoolean(params.get('micMandatory')):(params.get('mode')=='AGENT'?true:false)),                                                                
                                screenShareMode: (params.has('screenShareMode') ? params.get('screenShareMode'):''),                                                                                               
                        }
                </script>
                <script defer="defer" src="./static/js/main.<?php echo $conf["js_id"]; ?>.js"></script>
                <link href="./static/css/main.<?php echo $conf["css_id"]; ?>.css" rel="stylesheet">
        </head>
        <body>
                <noscript>You need to enable JavaScript to run CruxVideo</noscript>
                <div id="root"></div>
        </body>
</html>