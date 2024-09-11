<?php
echo "Test Page";
die;
	require ("../common.php");
        $role = $_SESSION["role"];
        require ("../check_user_login.php");

        switch($role){
                case "admin":
                case "tl":
                case "supervisor":
                case "ccm":
                        break;
                default:
                        echo "Unauthorized Access";
                        exit;
        }

	$tenure = $_GET["t"];

	$qry = "select date(now()), date(date_add(now(), interval -1 day)), date(date_add(now(), interval  -WEEKDAY(now()) day)), ";
        $qry .= "(curdate() - INTERVAL((WEEKDAY(curdate()))+7) DAY),  concat(left(date(now()),7),'-01'), ";
        $qry .= "concat(left(date(curdate() - INTERVAL 1 MONTH),7),'-01'),";
        $qry .= "concat(left(date(curdate() - INTERVAL 2 MONTH),7),'-01')";
        $dt = $con->one_array($qry);

        switch($tenure){
		case "today":                        
                        break;		
                case "yesterday":
 			$whr = "for_date between '".$dt[1]."' and '".$dt[0]."'";
                        break;
                case "wtd":
                        $whr = "for_date >= '".$dt[2]."'";
                        break;
                case "mtd":
                       	$whr = "for_date >= '".$dt[4]."'";
                        break;
                case "pmtd":
                        $whr = "for_date between '".$dt[5]."' and '".$dt[4]."'";
                        break;
		default:
			if($_POST["type"] == "custom"){
				$whr = "for_date between '".$_POST["dtf"]."' and '".$_POST["dtt"]." 23:59'";				
				$tenure = "custom";
			}
			break;
		
	}

	if($tenure != "today") {

		$qry = "select  for_date `Date`, agent_id `NT`, agent_name `Agent`, login `Login`, sessions `Sessions`, dialed `Dialed`, answered `Answered`,";
		$qry .= " total_login `Total Login`, total_breaks `Total Breaks`, total_ready `Total Ready`, in_dialing 'In Dialing', in_call `In Call`, in_wrap `In Wrap`";
		$qry .= " from  agent_apr where $whr";

		$ta = "";
	} else {
		// TODAY'S APR REPORT :: 15-12-2022 :: Salim
		$qry = "select  ts 'Date', s.user_id 'NT', s.call_center_id 'Call Center', s.full_name 'Agent', DATE_FORMAT(login,'%h:%i %p') 'Login',";
 		$qry .= " sessions 'Sessions', dialed 'Dialed',ans 'Answered', sec_to_time(stm) 'Total Login',";  
	  	$qry .= " sec_to_time(pd + IFNULL(ex_wrap,0)) 'Total Breaks', sec_to_time(rd - IFNULL(ex_wrap,0)) 'Total Ready', sec_to_time(in_call) 'In Call', ";
		$qry .= " sec_to_time(in_wrap) 'In Wrap'";
		//$qry .= " sec_to_time(on_hold) 'On Hold'";  	  
	  	$qry .= " from ( select user_id, ts, min(login) login, sum(stm) stm, count(*) sessions, call_center_id, manager_id, full_name"; 
	  		$qry .= " from ( select date(s1.timestamp) ts,  s1.id, s1.user_id, min(a1.enter_timestamp) login, u.call_center_id, u.manager_id,";
			// $qry .= " timestampdiff(second,min(enter_timestamp), max(exit_timestamp)) stm,"; 
			$qry .= " timestampdiff(second,min(enter_timestamp), max(IFNULL(exit_timestamp,now()))) stm,";
			$qry .= " u.full_name";
	  		$qry .= " from cv.sessions s1";  
	  		$qry .= " inner join cv.session_actions a1 on s1.id=a1.session_id and a1.`action` in ('READY','PAUSE','LOGOUT')";   
	  		$qry .= " inner join cv.users u on u.id=s1.user_id and u.role='agent'";  
	  		$qry .= " where s1.timestamp > '".$dt[0]."'";
			$qry .= " and s1.user_id is not null";		
	  		$qry .= " group by date(s1.timestamp), s1.id, s1.user_id, u.full_name";
			$qry .= " ) satm group by user_id, ts,  full_name";  
	      	$qry .= " ) s";
	  	$qry .= " inner join cv.users u on s.user_id=u.id";
	  	$qry .= " left join ("; 
	  		$qry .= " select agent_id, date(timestamp) tm, sum(dur) in_call, count(*) dialed, sum(case when call_status='CONTACTED' then 1 else 0 end) ans";  
	  		$qry .= " from cv.agent_locks ";
			$qry .= " where timestamp > '".$dt[0]."'";
			$qry .= " group by agent_id, date(timestamp)"; 
	  		$qry .= " ) as ic on s.user_id=ic.agent_id and s.ts=ic.tm"; 	  

	  	$qry .= " left join (";  
	  		$qry .= " select user_id, tm, sum(rd) rd from ("; 
	  			$qry .= " select user_id, date(s.timestamp) tm, rs.id, timestampdiff(second, min(enter_timestamp), max(exit_timestamp)) rd"; 
	  			$qry .= " from cv.ready_session_actions a";  
	  			$qry .= " inner join cv.ready_sessions rs on a.ready_id=rs.id";  
	  			$qry .= " inner join cv.sessions s on s.id=rs.session_id";  
	  			$qry .= " where a.enter_timestamp > '".$dt[0]."'";
				$qry .= " group by user_id, date(s.timestamp), rs.id"; 
	  		$qry .= " ) as ready group by user_id, tm";  
	  	$qry .= " ) as sr on s.user_id=sr.user_id and s.ts=sr.tm";  
	    
	  	$qry .= " left join (";  
	  		$qry .= " select user_id, tm, sum(pd) pd from (";  
	  			$qry .= " select user_id, date(s.timestamp) tm, ps.id, timestampdiff(second, min(enter_timestamp), max(exit_timestamp)) pd";  
	  			$qry .= " from cv.pause_session_actions a";  
	  			$qry .= " inner join cv.pause_sessions ps on a.pause_id=ps.id";  
	  			$qry .= " inner join cv.sessions s on s.id=ps.session_id";  
	  			$qry .= " where a.enter_timestamp > '".$dt[0]."'";
				$qry .= " group by user_id, date(s.timestamp), ps.id";  
	  		$qry .= " ) as pause group by user_id, tm";  
	  	$qry .= " ) as sp on s.user_id=sp.user_id and s.ts=sp.tm";

		$qry .= " left join (";
			$qry .= " select agent_id, dt, sum(tm) on_hold from (";
			$qry .= " select agent_id, date(al.timestamp) dt, timestampdiff(second,min(a.enter_timestamp), max(a.exit_timestamp)) tm";
			$qry .= " from agent_locks al";
			$qry .= " inner join call_actions a on a.call_id=al.call_id and a.action='ON_HOLD'";
			$qry .= " where al.timestamp > '".$dt[0]."' group by agent_id, date(al.timestamp), al.call_id";
			$qry .= " ) as oh group by agent_id, dt ";
		$qry .= " ) as ioh on ioh.agent_id=s.user_id and s.ts=ioh.dt";

		
	  	$qry .= " left join (";  
	  		$qry .= " select agent_id, dt, sum(tm) in_wrap from (";  
	  			$qry .= " select agent_id, date(al.timestamp) dt, timestampdiff(second,min(a.enter_timestamp), max(a.exit_timestamp)) tm";  
	  			$qry .= " from cv.agent_locks al";  
	  			$qry .= " inner join cv.call_actions a on a.call_id=al.call_id and a.action='IN_WRAP'";  
	  			$qry .= " where al.timestamp > '".$dt[0]."'";
				$qry .= " group by agent_id, date(al.timestamp), al.call_id";  
	  		$qry .= " ) as iw group by agent_id, dt";   
	  	$qry .= " ) as inw on inw.agent_id=s.user_id and s.ts=inw.dt";  

	  	$qry .= " left join (";  
	  		$qry .= " select agent_id, dt, sum(tm) ex_wrap from (";  
	  			$qry .= " select agent_id, date(al.timestamp) dt, timestampdiff(second,min(a.enter_timestamp), max(a.exit_timestamp)) tm";  
	  			$qry .= " from cv.agent_locks al";  
	  			$qry .= " inner join cv.call_actions a on a.call_id=al.call_id and a.action='EXCESS_WRAP'"; 
	  			$qry .= " where al.timestamp > '".$dt[0]."'";
				$qry .= " group by agent_id, date(al.timestamp), al.call_id";  
	  		$qry .= " ) as ixw group by agent_id, dt";   
	  	$qry .= " ) as inxw on inxw.agent_id=s.user_id and s.ts=inxw.dt";
		$ta = "s.";
	}

	switch($role) {
		case "admin":
			break;
		case "supervisor":
        		//$qry .= " and ".$ta."call_center_id=".$_SESSION["$role-cc_id"];
			break;
		case "ccm":
			//$qry .= " and ".$ta."call_center_id in (select type_id from user_scope where user_id=".$_SESSION["$role-uid"]." and type='call_center') ";
			break;
		case "tl":
			/* TL Report :: 11-01-2023 :: Salim */                      
		        //$qry .= " and ".$ta."manager_id=".$_SESSION["$role-uid"];
			$qry .= " and ".$ta."manager_id='".$_SESSION["userid"]."'";
			break;
		default:
			$qry .= " 1=2";
	}

	$qry .= " order by Date, Agent";

	output_to_csv($qry, $con, "apr_".$tenure.".csv", FALSE);

?>
