
const createButton = document.getElementById("createButton");
const settingsButton = document.getElementById("settingsButton");
const closeModal = document.getElementById("closeModal");
const modalWindow = document.getElementById("modalSettings");
const playerNameText = document.getElementById("playerNameContent");
const playerNameButton = document.getElementById("changeName");
const userNameText = document.getElementById("usernameText");
const joinButton = document.getElementById("joinButton");
const joinCode = document.getElementById("roomCode");
const roomCodeButton = document.getElementById("changeRoomCode");
const modalJoin = document.getElementById("modalJoin");
const joinRoomBtn = document.getElementById("joinRoomButton")

let username = 'player'
let roomToJoin = ''
let playersInGame = []
let socketHeaders = {
        "username":username,
        "id": sessionStorage.getItem('PID')
}





closeModal.addEventListener("click",()=>{modalWindow.style.display = "none"})

settingsButton.addEventListener("click",()=>{modalWindow.style.display = "block"})

createButton.addEventListener("click", CreateRoom)

playerNameButton.addEventListener("click", ()=>{
    username = playerNameText.value;
    console.log(`username changed to: ${username}`);
    userNameText.innerText = username
   socketHeaders.username = username
   console.log(`socket headers: ${socketHeaders}`)
})
joinButton.addEventListener('click',()=>{
    modalJoin.style.display = "block"
})
roomCodeButton.addEventListener('click',()=>{
    roomToJoin = joinCode.value;
    sessionStorage.setItem('RID',`${roomToJoin}`)
    console.log(roomToJoin)

})
joinRoomBtn.addEventListener('click',()=>{
    console.log('Join clicked')
    joinRoom()
})


async function CreateRoom() {
  const roomCreate = await fetch('create-room',{
    headers : {
        'username': username
    }}

  )
  try{
     if (!roomCreate.ok) {
         console.log('error connecting socket!')

        console.error(error)
    } else {
        console.log('connecting socket!')
        socket.connect()
        socket.emit('startgame')

    }
}catch(error){
    console.log(error)
}  
}



async function joinRoom(){
    socket.connect()
    socket.emit('joingame',roomToJoin)
}

async function drawLobby(){
    const url = 'getLobby'
    try {
        const lobbyHtml = await fetch(url)
        if(!lobbyHtml.ok){
            console.error(lobbyHtml)
        }else{
            const newPage = lobbyHtml.text()
            console.log(await newPage)
            const lobbyArea = document.getElementById('lobby')
            document.getElementById('main-content').style.display = 'none'
            lobbyArea.insertAdjacentHTML('beforeend', await newPage)
            updateLobbyText()
            document.getElementById('roomCodeLobbyDisplay').innerText = `Room Code: ${sessionStorage.getItem('RID')}`
            document.getElementById('startButton').addEventListener('click',()=>{callStartGame(true)})
        }
    } catch (error) {
        console.error(error)
    }
}

function updateLobbyText(){
        let i = 0;
        do {
        console.log(playersInGame)

        const playerName = document.getElementById(`playerBox${i}`)
        playerName.innerText = playersInGame[i]
        i++
    } while (i < playersInGame.length);

}

async function callStartGame(isHost){
    console.log('start game clicked!')
    try {
        const url = 'retrieve-game-files'
        const files = await fetch(url)
        if(!files.ok){
            console.error(files)
        }else{
            const game = files.text();
            const gameArea = document.getElementById('gameRoom');
            document.getElementById('lobby').style.display = 'none';
            gameArea.insertAdjacentHTML('beforeend',await game);
            if(isHost) socket.emit('lobbyReady',sessionStorage.getItem('RID'));
            addGameListeners();
        }
    } catch (error) {
        console.log(error)
    }
}

const socket = io({
    autoConnect: false,
    extraHeaders:socketHeaders
 });

socket.on('PID',(playerId)=>{
    sessionStorage.setItem('PID',`${playerId}`)
})

socket.on('RID',(roomId)=>{
    console.log('setting room id to', roomId)
    sessionStorage.setItem('RID',`${roomId}`)
    console.log('room ID received... spinning up lobby now...')
    drawLobby()

})

socket.on('updatePlayers',(playersInRoom)=>{
    if(playersInRoom.length > 0){
    console.log(playersInRoom)
    playersInGame = playersInRoom
    updateLobbyText()}
})

socket.on('rejoin',()=>{console.log('getting lobby for rejoin'); drawLobby()})
function callStartLoop(){
    console.log(`startbutton pressed`)
    socket.emit('startGame')
}
//game logic here:
    //socket calls
socket.on('gameStart',()=>{callStartGame(false)})
socket.on('addCitizen',((ok,message,serverStats)=>serverActionStats(ok,message,serverStats,true)))
socket.on('getWood',(ok,message,serverStats)=>serverActionStats(ok,message,serverStats, true))
socket.on('getCart',(ok,message,serverStats)=>serverActionStats(ok,message,serverStats, true))
socket.on('setTraps',(ok,message,serverStats)=>serverActionStats(ok,message,serverStats,true))
socket.on('runTraps',(ok, message, serverStats)=>serverActionStats(ok,message,serverStats,true))
socket.on('runFood', (ok,message,serverStats)=>{serverActionStats(ok, message,serverStats, true)})
socket.on('buildHut',(ok,message,serverStats)=>{serverActionStats(ok,message,serverStats,true)})
socket.on('assignWoodWorker',(ok,message,serverStats)=>{serverActionStats(ok,message,serverStats,true)})
socket.on('runWoodWorker',(ok,message,serverStats)=>{serverActionStats(ok,message,serverStats,true)})


//listeners and stats
function addGameListeners(){
    try {
        document.getElementById('buttonGetWood').addEventListener('click',()=>{getWood()})
        document.getElementById('buttonGetCart').addEventListener('click',()=>{if(clientStats.cartUnlocked===false)getCart()})
        document.getElementById('Auto-Scroll-Toggle').addEventListener('click',()=>{switch (autoScroll) {
            case true:
                autoScroll = false
                document.getElementById('Auto-Scroll-Toggle').style.backgroundColor = 'red'
                break;
            case false:
                autoScroll = true
                document.getElementById('Auto-Scroll-Toggle').style.backgroundColor = 'hwb(39 70% 4%)'
            default:
                break;
        }})
        document.getElementById('buttonSetTraps').addEventListener('click',()=>{setTraps()})
        document.getElementById('buttonBuildHut').addEventListener('click',()=>{buildHut()})
        document.getElementById('addWoodWorker').addEventListener('click',()=>{assignWoodWorker()})

        setElementMap();
    } catch (error) {
        console.log(error)
    }


}
let clientStats = {
        wood: 0,
        woodGatherRate:2,
        food: 2,
        cloth: 0,
        traps: 0,
        trapCost: 2,
        fireRate:5,   
        huts: 1,
        hutSpace: 5,
        hutWoodCost: 20,
        hutClothCost: 10,
        hutUnlocked: false,
        cartUnlocked: false,
        cartCost: 20,
        cartUpgradeGatherRate: 3,
        citizens:{
            unassignedCitizens:0,
            woodWorker:0,
        }
    }
const getStatValue = (stat)=>{ return clientStats[stat]}
const uiElementUpdates = new Map()
function setElementMap(){
uiElementUpdates.set('woodText', clientStats.wood);
uiElementUpdates.set('foodText', clientStats.food);
uiElementUpdates.set('clothText', clientStats.cloth);
uiElementUpdates.set('trapsText', clientStats.traps);
uiElementUpdates.set('hutCountText', clientStats.huts);
uiElementUpdates.set('UnassignedText', clientStats.citizens.unassignedCitizens);
uiElementUpdates.set('woodGathererText', clientStats.citizens.woodWorker);
}

function serverActionStats(ok = false, message, serverStats, updateUI = false){
    if(ok){
        console.log(message)
        clientStats = serverStats
        console.log('updated stats: ',clientStats)
        if(updateUI){
            reDrawUi()
        }
    } else{
        console.log(message)
    }
    writeEvent(message)

}
function reDrawUi() {
  setElementMap()
  uiElementUpdates.forEach((value,key)=>{
    document.getElementById(key).innerText = String(value)
  })
}

//calls to server
function getWood(){
    const actionName = 'getWood'
    socket.emit('gameAction',sessionStorage.getItem('PID'), actionName)
}

function getCart(){
    const actionName = 'getCart';
    socket.emit('gameAction',sessionStorage.getItem('PID'), actionName)
}

function setTraps(){
    const actionName = 'setTraps'
    socket.emit('gameAction',sessionStorage.getItem('PID'), actionName)
}

function buildHut(){
    const actionName = 'buildHut'
    socket.emit('gameAction',sessionStorage.getItem('PID'),actionName)
}

function assignWoodWorker(){
    const actionName = 'assignWoodWorker'
    socket.emit('gameAction',sessionStorage.getItem('PID'), actionName)
}
//Event Box Logic
let autoScroll = true
let eventMessageId = 0
let messagesLog = []
 function writeEvent(message){
    const eventBox = document.getElementById('eventBox')
    const text = (`<p id="event-${eventMessageId}">${message}</p>`)
    eventBox.insertAdjacentHTML('beforeend',text)

    eventMessageId++
    messagesLog.push(eventMessageId)
    if(messagesLog.length>10){
    do {
        const removedElement = messagesLog.shift()
        console.log(
            document.getElementById(`event-${removedElement}`).remove()
        )
    } while (messagesLog.length>10);
    }
    const scrollToZero = Math.abs(eventBox.scrollHeight-eventBox.scrollTop)

    if(!Math.abs(eventBox.scrollHeight - eventBox.clientHeight - eventBox.scrollTop) <= 1 && autoScroll === true){
        eventBox.scroll({
            top: scrollToZero,
            behavior: "smooth",
        })
    }
 }


