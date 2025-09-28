let test = 0
let roomStartingId = 69420
let rooms = []
const Room = {
    id:"null",
    roomName: "default room",
    players: [],

    listRoom(){
        console.log(`New room created: ${this.id}, Room Name: ${this.roomName}`)
        console.log(`PlayerCount: ${this.players.length}`)
    }
}
function createRoom(req,res,hostPlayer){
    roomStartingId++;
    const newRoom = Object.create(Room);
    newRoom.id = roomStartingId;
    newRoom.roomName = `${hostPlayer.name}'s Room`
    newRoom.players = []
    newRoom.players.push(hostPlayer);
    newRoom.listRoom()
    rooms.push(newRoom)
    return newRoom.id
}

function isValidRoom(roomId,player){
    let found = null;
    for(let i = 0; i < rooms.length; i++){
        console.log(`checking room: ${rooms[i].id}`)
        if(`${rooms[i].id}` === roomId){
            console.log(`room found: room ${rooms[i].id}. Adding player to room`)
            found = true
            addPlayerToRoom(player, i)
        }
    }
    return found
}

function addPlayerToRoom(player, roomIndex){
    player.countNumber = (rooms[roomIndex].players.length + 1)
    console.log(`player position in room: ${player.countNumber}`)
    rooms[roomIndex].players.push(player);

}

function getRoomObject(roomId, username){

    const numberRoomId = Number(roomId)
    let playerPosition = 'null'
    console.log(`looking for room ${roomId}`)
    try{
        const room = rooms.find((room) => room.id === numberRoomId)
        if(room === null){
            
        }
        console.log(`finding players position in room: ${room.id}`)
    
        playerPosition = room.players.length;
    } catch(error)
    {
        console.error(error)
    }
    console.log(`Player position found at ${playerPosition}`)
    return playerPosition
}

function listRooms(){
return rooms;    
}

function getRoomPos(roomId){
    try{
    console.log(`getting positions in room: ${roomId}`)
    let roomPos=[];
    let tempPlayerObj = {username: '',
                        position: ''
                    }
    const roomSearch = Number(roomId)
    console.log(`room search is ${typeof roomSearch}`)
    const room = rooms.find((room)=> room.id === roomSearch)
    console.log(`room found for positioning: ${room.id}`)
    for(let i = 0; i < room.players.length; i++){
        let username = room.players[i].name;
        let position = room.players[i].countNumber;
        let player = Object.create(tempPlayerObj)
        player.username = username
        player.position = position
        roomPos.push(player)
    }
    console.log(`Position array: ${roomPos}`)
    return roomPos
}catch(error){
    console.error(error)
}

}

export default{
    rooms,
    test,
    createRoom,
    isValidRoom,
    getRoomObject,
    listRooms,
    getRoomPos
}