import test from "node:test";
import gameNotifications from "./gameNotifications.mjs";
import GameRound from "./gamelogic.mjs";
class gameRoom {
    static startingRoomId = 420
    static rooms = []
    static listRooms(){
        console.log(`active rooms: `,gameRoom.rooms)
    }
    static validatePlayer(socket,roomToJoin){
        console.log(`a player is trying to join ${roomToJoin}`)
        const PID = socket.handshake.headers.id
        console.log(`validating player: ${socket.handshake.headers.username} with id: ${PID}`)
        let inGame = false
        for (const room of gameRoom.rooms){
            console.log(`checking to see if player is in room ${room.id} out of rooms:`)
            gameRoom.listRooms()
            const checkPlayer = room.playersInRoom.find((p)=>String(p.id) === String(PID))
            if(checkPlayer !== undefined){

                if(room.id != roomToJoin){
                    console.log('player is joining a new room... removing from old room')
                    room.playersInRoom =room.playersInRoom.filter((p)=>p != checkPlayer)
                }
                if(String(room.id) === String(roomToJoin)){
                inGame = true
                console.log(`Player: ${socket.handshake.headers.username} was found in room ${checkPlayer.id}`)
                }
            }

    }
     return inGame
    }

    static findAndJoinRoom(socket,roomToJoin){
        console.log(`attempting to join ${roomToJoin}`)
        let playerInGame = false
        if(gameRoom.validatePlayer(socket,roomToJoin)){
            playerInGame = true
            console.log(`player ${socket.handshake.headers.username} is already in a game and cannot join another`)   
        }
        const room = gameRoom.rooms.find((room) => String(room.id) === roomToJoin)
        if(room){
            console.log(`room ${room.id} found`)
            
            const playerObj = ()=>{ 
                        if(!playerInGame){

                            return new player(socket.handshake.headers.username, socket)
                        }else{
                             return player.activePlayers.find((user)=>`${user.id}`=== `${socket.handshake.headers.id}`)
                        }
                    }
            if(!playerInGame){
            console.log(`Had to create a new player: ${playerObj().playerUsername}`)
            room.joinRoom(playerObj(),room)  
            } else{
                const rejoingingPlayer = playerObj()
                console.log(`Player: ${rejoingingPlayer.playerUsername} is already in room... skipping join sequence`)
                rejoingingPlayer.socket = socket
                socket.join(`${room.id}`)
                rejoingingPlayer.socket.emit('rejoin')
                room.playerJoined()
                
            }          
        } else {
            console.log('error on room',room)
        }

    }
    constructor(playerObj){
        this.id = gameRoom.startingRoomId;
        gameRoom.rooms.push(this)
        this.PlayerHost = playerObj
        gameRoom.startingRoomId++ 
        this.playersInRoom.push(playerObj)
        this.playerUsernames.push(playerObj.playerUsername)
        playerObj.socket.emit('RID',this.id)
        playerObj.socket.join(`${this.id}`)
        this.gameHandler = new GameRound(this)
        this.gameHandler.runNewGame()
    }
    playerUsernames = []
    playersInRoom = []
    joinRoom(playerObj,room){
        this.playersInRoom.push(playerObj)
        this.playerUsernames.push(playerObj.playerUsername)
        console.log(`player ${playerObj.playerUsername }`)
        playerObj.socket.emit('RID',room.id)
        playerObj.socket.join(`${room.id}`)
        this.playerJoined()
    }

    playerJoined(){
        console.log('updating player list of room:', this.id)
        const playerHostSocket = this.PlayerHost.socket.nsp
        
        playerHostSocket.to(`${this.id}`).emit('updatePlayers',(this.playerUsernames))
    }

}


class player {
    static activePlayers = []
    static startingPlayerId = 69
    static checkPlayerInGame(username){
        let found = false
        let i = 0;
        do {
            const index = player.activePlayers[i].playerUsername
            if(index === username){
                found = true
            }
            console.log(index)
            i++
        } while (i < player.activePlayers.length);
        return found
    }
    static playerActionMessage(socket, action, ok=true, message, stats){
    console.log(`Player ID: ${socket.id} called ${action}. Success:${ok} new player stats: `, stats)
    socket.emit(`${action}`, ok, message, stats)
    }

    static doPlayerAction(pid,action){
        const user = player.activePlayers.find((p)=>String(p.id) === String(pid))
        console.log(`Player with id: ${pid}, attempted to perform ${action}. Searched for player and found ${user} out of users:`)
        player.logPlayerIds()
        if(user){
            switch (action) {
                case 'getWood':
                    user.getWood()
                    break;
                case 'getCart':
                    user.getCart()
                    break;
                case 'setTraps':
                    user.setTraps()
                    break;
                case 'addCitizen':
                    user.addCitizen()
                    break;
                case 'buildHut':
                    user.buildHut()
                    break;
                case 'assignWoodWorker':
                    user.assignWoodWorker();
                    break;
                default:
                    console.log(action,' seems to have not been implemented')
                    break;
            }
        }
    }
    static logPlayerIds(){
        const playerList = player.activePlayers
        console.log('playerID list [')
        for (const user in playerList){
            console.log(playerList[user].id)
        }
        console.log(']')
    }
    constructor(username, socket) {
        this.id = player.startingPlayerId;
        this.playerUsername = username;
        player.startingPlayerId++;
        player.activePlayers.push(this)
        this.cooldowns = new Map()
        this.socket = socket 
        try {
            this.socket.emit('PID',this.id)
        } catch (error) {
            console.log(error)
        }


    }
    //function to call to listen for stat state change and calls stat based events

    stats = {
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
            unassignedCitizens:1,
            woodWorker:0,
        }
    }
    calculateTotalSpace(){
        const totalSpace = (this.stats.huts*this.stats.hutSpace)
        return totalSpace
    }

        headCount(){
        const valuesArr = Object.values(this.stats.citizens)
        const arrSum = valuesArr.reduce((accumulator, currentValue)=>accumulator+currentValue,0)
        return arrSum
    }
    //tracks cooldowns for actions
    checkReady(action,ms = 5000){
        const now = Date.now();
        const until = this.cooldowns.get(action) ?? 0;
        if (now < until) return false;
        this.cooldowns.set(action, now + ms);
        return true;

    }
    getWood(){
        const actionName = 'getWood'
        const coolDown = 5000
        if(!this.checkReady(actionName, coolDown)){
            player.playerActionMessage(this.socket, actionName, false, gameNotifications.wood_add_false,this.stats)
            return
        } 
        this.stats.wood+= this.stats.woodGatherRate;
        player.playerActionMessage(this.socket, actionName, true, gameNotifications.wood_add_true,this.stats)
    }
    getCart(){
        const actionName = 'getCart'
        if(this.stats.cartUnlocked === false && this.stats.wood >= this.stats.cartCost){
            this.stats.cartUnlocked = true;
            this.stats.wood -= this.stats.cartCost;
            this.stats.woodGatherRate += this.stats.cartUpgradeGatherRate;
            player.playerActionMessage(this.socket,'getCart',true, gameNotifications.cart_unlock_true, this.stats)
        } else{
            player.playerActionMessage(this.socket, actionName, true, gameNotifications.cart_unlock_false, this.stats)
        }
    }
    setTraps(){
        const actionName = 'setTraps'
        if(this.stats.wood >= this.stats.trapCost){
            this.stats.traps++;
            this.stats.wood -= this.stats.trapCost;
            player.playerActionMessage(this.socket,actionName,true,gameNotifications.trap_add_true, this.stats)
        } else {
            player.playerActionMessage(this.socket, actionName, false,gameNotifications.trap_add_false, this.stats)
        }
    }

    addCitizen(){
        const actionName = 'addCitizen'
        const spaceUsed = this.headCount()
        if(this.calculateTotalSpace() > spaceUsed){
            this.stats.citizens.unassignedCitizens++
            player.playerActionMessage(this.socket,actionName,true,gameNotifications.citizen_added,this.stats)
        }
    }
    runTraps(){
        const actionName ='runTraps'
        const chance = Math.random()
        if(chance > .2){
            const foodGained = this.stats.traps * Math.floor(Math.random()*3);
            const clothGained = this.stats.traps * Math.floor(Math.random()*2)
            this.stats.cloth += clothGained
            this.stats.food += foodGained;
            player.playerActionMessage(this.socket, actionName, true, `${gameNotifications.food_added}${foodGained}.${gameNotifications.cloth_added} ${clothGained}`,this.stats)
        }
    }
    runFood(){
        const actionName = "runFood"
        const foodCost = (this.headCount()*2)
        console.log(this.headCount())
        if(foodCost <= this.stats.food){
            this.stats.food -= foodCost;
            player.playerActionMessage(this.socket, actionName, true, `${gameNotifications.food_removed} ${foodCost}`,this.stats);
        }else if(foodCost > this.stats.food){
            const killFromHunger = ()=>{ let citizenArr = [];
            citizenArr.push(this.stats.citizens.unassignedCitizens,this.stats.citizens.woodWorker);
            const citizenToRemove = citizenArr[Math.floor(Math.random()*citizenArr.length)];
            return citizenToRemove};
            if(killFromHunger > 0){
                killFromHunger -= 1
                //player.playerActionMessage(this.socket,actionName,true, `${gameNotifications.killed_from_hunger}`,this.stats)
            } else {
                
            }
           
        }
    }
    buildHut(){
        const actionName = "buildHut"
        if(this.stats.wood >= this.stats.hutWoodCost && this.stats.cloth >= this.stats.hutClothCost){
            this.stats.wood-= this.stats.hutWoodCost;
            this.stats.cloth -= this.stats.hutClothCost;
            this.stats.huts += 1
            player.playerActionMessage(this.socket,actionName,true,gameNotifications.hut_build_true,this.stats)
        }else{
            player.playerActionMessage(this.socket,actionName,false,gameNotifications.hut_build_false,this.stats)
        }
    }
    assignWoodWorker(){
        const actionName = "assignWoodWorker"
        if(this.stats.citizens.unassignedCitizens > 0){
            this.stats.citizens.unassignedCitizens--;
            this.stats.citizens.woodWorker++
            player.playerActionMessage(this.socket,actionName,true,gameNotifications.woodworker_add_true,this.stats)
        }
    }
    runWoodWorker(){
        const actionName = "runWoodWorker"
        if(this.stats.citizens.woodWorker>0){
            const woodGain = this.stats.citizens.woodWorker * this.stats.woodGatherRate
            this.stats.wood += woodGain
            player.playerActionMessage(this.socket, actionName,true,`${gameNotifications.wood_worker_gather}${woodGain}`,this.stats)
        }
    }
    logname(){
        console.log(`Playername is ${this.playerUsername}`)
    }

}

async function startGame(socket) {
    try{
        console.log('creating game')
        const newPlayer = new player(socket.handshake.headers.username, socket);
        newPlayer.logname;
        const newGame = new gameRoom(newPlayer)
        console.log(`player created room: ${newGame.id}`)
        newGame.playerJoined()
    } catch (error){
        console.log(error)
    }
}
export default {
    gameRoom,
    player,
    startGame,
}
const fakeSocket = new class socket{
     emit(){
        console.log('test')
    }
    
}

const testUser = new player('poopoo',fakeSocket)
testUser.runFood()
testUser.runFood()

