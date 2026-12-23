const K=[];
const add=(p,color,s)=>s.split(';').forEach((x,i)=>{const[n,q,u]=x.split(',');K.push({id:p+(i+1),n,q:+q||1,u:u?'Duty':'แผนก',color})});
add('A','#2563eb','ทางเข้า/ออกลูกค้า,2,d;ประตู GR Dry,1,d;ประตู GR Fresh,3,d;ประตู O2O,2,d;ห้องขยะแห้ง/เปียก,2,d;ประตูห้อง Cash,2,d;Strong Room,2,d;Cash room Safe,2,d;ประตูส่งเงิน,2,d;Petty Cash Safe,1,d;ตู้คอนเทนเนอร์ #1-7,7,d;ประตูภัตตาคาร,1,d;ประตูหนีไฟ Zone 4,1,d');
add('B','#db2777','Key Box (Asgm 1),2,d;Key Box (Asgm 2),2,d;Key Box Duty,2,d;Cashroom Keycard;Center Cashier Safe;ประตูห้อง G/R;ประตูห้อง SOS;ประตูห้องประชุม;Forklift ไฟฟ้า #1;Forklift ไฟฟ้า #2;Forklift ไฟฟ้า #3;Forklift ไฟฟ้า #4;Forklift น้ำมัน #1;Forklift น้ำมัน #2;Forklift น้ำมัน #3;Scooter #1;Scooter #2;Scooter #3;Stacker #1;Stacker #2;Stacker #3;Stacker #4;กุญแจตู้บุหรี่,3;กุญแจตู้สุรา');
add('C','#059669','ประตูห้อง MDB;ประตูห้อง Chiller;ประตูห้อง Firepump;ประตูห้อง Compressor;ประตูห้อง Generator');
if(typeof module!=='undefined')module.exports=K;
