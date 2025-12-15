// === Onglets ===
const tabs = document.querySelectorAll('.tab-btn');
const sections = document.querySelectorAll('.section');

tabs.forEach(tab=>{
    tab.addEventListener('click',()=>{
        tabs.forEach(t=>t.classList.remove('active'));
        sections.forEach(s=>s.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tab).classList.add('active');
    });
});

// === Theme toggle ===
document.querySelector('.theme-toggle').addEventListener('click',()=>{
    document.body.classList.toggle('dark');
});

// === Calculateur de Sous-Réseaux ===
function cidrToSubnetMask(cidr){
    let mask=[];
    for(let i=0;i<4;i++){
        if(cidr>=8){mask.push(255); cidr-=8;} 
        else {mask.push(cidr>0 ? 256-Math.pow(2,8-cidr):0); cidr=0;}
    }
    return mask.join('.');
}
function ipToBinary(ip){return ip.split('.').map(n=>("00000000"+parseInt(n).toString(2)).slice(-8)).join('');}
function binaryToIp(bin){return bin.match(/.{1,8}/g).map(b=>parseInt(b,2)).join('.');}

function calculateSubnet(){
    const ip=document.getElementById('ip').value.trim();
    let cidr=parseInt(document.getElementById('cidr').value);
    if(!ip || isNaN(cidr) || cidr<0||cidr>32){alert("IP ou CIDR invalide"); return;}
    const mask=cidrToSubnetMask(cidr);
    const ipBin=ipToBinary(ip);
    let networkBin=""; let broadcastBin="";
    for(let i=0;i<32;i++){
        networkBin+=(i<cidr)?ipBin[i]:'0';
        broadcastBin+=(i<cidr)?ipBin[i]:'1';
    }
    const network=binaryToIp(networkBin);
    const broadcast=binaryToIp(broadcastBin);
    const hostBits=32-cidr;
    const numHosts=hostBits===0?1:Math.pow(2,hostBits)-2;
    document.getElementById('subnetResult').innerHTML=
    `<b>IP :</b> ${ip}<br><b>Masque :</b> ${mask}<br><b>Adresse réseau :</b> ${network}<br><b>Adresse broadcast :</b> ${broadcast}<br><b>Nombre d'hôtes :</b> ${numHosts}`;

    // Visualisation graphique
    const visual=document.getElementById('subnetVisual');
    visual.innerHTML="";
    if(numHosts<=50){
        for(let i=0;i<numHosts;i++){
            const block=document.createElement('div');
            block.className='subnet-block';
            block.textContent=`Host ${i+1}`;
            visual.appendChild(block);
        }
    } else {
        visual.innerHTML="Trop d'hôtes pour visualisation graphique.";
    }
}

// Export CSV
document.getElementById('exportSubnet').addEventListener('click',()=>{
    const text=document.getElementById('subnetResult').innerText.replace(/\t/g,',').replace(/\n/g,'\r\n');
    const blob=new Blob([text],{type:'text/csv'});
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download="subnet.csv";
    link.click();
});

document.getElementById('calculate').addEventListener('click',calculateSubnet);

// === Ping simulé ===
function pingSimulated(){
    const target=document.getElementById('pingTarget').value.trim();
    if(!target){alert("Entrer URL ou IP"); return;}
    const start=performance.now();
    fetch("https://"+target,{mode:'no-cors'}).then(()=>{
        const end=performance.now();
        document.getElementById('pingResult').textContent=`Ping réussi : ${Math.round(end-start)} ms`;
    }).catch(()=>{
        const end=performance.now();
        document.getElementById('pingResult').textContent=`Ping impossible (CORS/site bloqué) : ${Math.round(end-start)} ms`;
    });
}

document.getElementById('pingBtn').addEventListener('click',pingSimulated);

// Export CSV ping
document.getElementById('exportPing').addEventListener('click',()=>{
    const text=document.getElementById('pingResult').innerText;
    const blob=new Blob([text],{type:'text/csv'});
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download="ping.csv";
    link.click();
});

// === Scanner de Ports ===
function scanPorts(){
    const target=document.getElementById('scanTarget').value.trim();
    if(!target){alert("Entrer URL ou IP"); return;}
    const ports=[80,443,8080];
    const resultDiv=document.getElementById('scanResult');
    resultDiv.innerHTML="Scanning...\n";
    ports.forEach(port=>{
        fetch("https://"+target+":"+port,{mode:'no-cors'})
        .then(()=>{resultDiv.innerHTML+=`Port ${port} : Ouvert\n`})
        .catch(()=>{resultDiv.innerHTML+=`Port ${port} : Fermé ou bloqué\n`});
    });
}

// Export CSV scanner
document.getElementById('exportScan').addEventListener('click',()=>{
    const text=document.getElementById('scanResult').innerText.replace(/\n/g,'\r\n');
    const blob=new Blob([text],{type:'text/csv'});
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download="scan_ports.csv";
    link.click();
});

document.getElementById('scanBtn').addEventListener('click',scanPorts);
