<?php

//      $json = '{"mobile":"9819735430","policy":"12345678","src":"Video Branch","cust_name":"Vaibhav"}';
//      echo urlencode(base64_encode($json));
//exit;

        $enc = json_decode(base64_decode($_GET["enc"]));
        if($enc){
                $mode = 'CLIENT';
                $redirect_url = "https://www.iciciprulife.com/";

                $curl = curl_init("https://rcvautonew.ipru.co/api/videosdk/get-token/");
                //$curl = curl_init("ww-web1:87/api/videosdk/get-token/");

                curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
                curl_setopt($curl, CURLOPT_POST, true);
                //curl_setopt($curl, CURLOPT_POSTFIELDS,  json_encode($data));
                curl_setopt($curl, CURLOPT_HTTPHEADER, [
                        'X-RapidAPI-Host: rcvautonew.ipru.co',
                        'Content-Type: application/json'
                ]);

                $token = str_replace('"', '', curl_exec($curl) );
                //$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhcGlrZXkiOiI4MzU4NmRiYy1hYzEwLTRkNzMtYTM0NS0xZjVjYmI5MGI5YjUiLCJwZXJtaXNzaW9ucyI6WyJhbGxvd19qb2luIl0sImlhdCI6MTczMjA5OTU5OSwiZXhwIjoxNzMyNzA0Mzk5fQ.2vCLJAvaULSnIboUQi2QJ4gZxUjfsQJtJ4jxj6D71vQ";
                curl_close($curl);


                // 1kke-rpy9-er38
                // 9fd2-df9i-c2rs
                $vidUrl = "/inbound/build/?mode=".$mode."&token=".$token."&roomid=".$_GET["mid"]."&cname=Customer&clegid=user333&title=Meeting Title"."&redirect_url=".$redirect_url;
        }else{
                $vidUrl = "";
        }
?>
<html>
        <head>
                <meta charset=""UTF-8 />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>IPRU :: Virutal Branch</title>
                <link rel="stylesheet" href="//code.jquery.com/ui/1.13.1/themes/base/jquery-ui.css">
                <script type="text/javascript" src="/js/jquery.min.js?v=v1.10331"></script>
                <script type="text/javascript" src="https://code.jquery.com/ui/1.12.0/jquery-ui.js"></script>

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
                                background:url(/inbound/imgs/ipru_loader_final.gif) center center no-repeat;
                                background-size: 300px 244px;
                        }
                        #logo {
                                position: absolute;
                                top: 88%;
                                left: 1%;
                                width: 12%;
                                height: 10%;
                                overflow:hidden;
                                /* background:url(imgs/CDPL_TM_Logo.png) center center no-repeat; */
                                background-size: 300px 244px;
                                /* z-index: 1000; */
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
                        @media only screen and (max-width: 768px) {
                                #loadertext {
                                        top: 65%;
                                        font-size: 20px;
                                }
                                #vc {
                                        background-size: 200px 162px;
                                }
                                #logo {                                    
                                    background-size: 280px 200px;
                                }
                        }
                </style>
                <script type="text/javascript">
                        function init() {
                                $("#loadertext").hide();
                        }                        

                        function join_button_click(clegid){

                        } 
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
                        <img id="logo" src="imgs/CDPL_TM_Logo.png" alt="">
                </div>
        </body>
</html>
