
let startingId = 69
let activePlayers = []
const Player = {
    id: "unset",
    name: "player",
    ip:'unset',
    countNumber: 0
}

function createPlayer (name,ip){
 try {
    const playerId = startingId += 1;
    const newPlayer = Object.create(Player);
    newPlayer.id = playerId
    newPlayer.name = name;
    newPlayer.ip = ip
    activePlayers.push(newPlayer)
    console.log(`${newPlayer.name} has joined! ID: ${newPlayer.id}, connection IP: ${newPlayer.ip}`  )
    return newPlayer
 } catch (error) {
    return console.log(console.error('oopsie daisies'))
 }

}

function setPlayerCountNumber(username, playerpos){
    try{
    const playerObj = activePlayers.find((player)=> player.name === username);
    playerObj.countNumber = playerpos
    } catch (error){
        console.error(error)
    }
}

export default{
    activePlayers,
    createPlayer,
    setPlayerCountNumber,
}