// remove comments below for dev... they were just permanently turned off
export default class GameRound{
    static async checkPlayerStats(player, checkDaily){
        const statsBasedEvents = []
        if(player.stats.wood >= 30 && player.stats.food > 10){
            const addCitizenThreshold = .7
            const chance = Math.random()
            if(chance > addCitizenThreshold){
                console.log(`${player.username} will receive more citizen(s)`)
                statsBasedEvents.push(()=>{player.addCitizen()})
            }
           
            }
         if(player.stats.traps > 0){
            statsBasedEvents.push(()=>{player.runTraps()})
            }
        if(checkDaily){
            statsBasedEvents.push(()=>{player.runFood()})
            statsBasedEvents.push(()=>{player.runWoodWorker()})
        }
        return statsBasedEvents
        
    }

    constructor(room){
        this.room = room
        this.timer = null
        this.players = room.playersInRoom
        this.eventQueue = []
        this.dayLength = 20
        this.timeOfDay = 0
        this.dayCount = 0
        this.tickTimer = 5000
        this.longEventQueue = {}
    }

    runNewGame(){
        if(this.timer){
            return
        }
        this.gameLoop()
        this.timer = setInterval(()=>this.gameLoop(),this.tickTimer)
    }
    dayTicker(){
        let newDay = false
        this.timeOfDay += this.tickTimer/1000;
        if(this.timeOfDay >= this.dayLength){
            this.timeOfDay = 0
            this.dayCount++
            console.log('new day: ', this.dayCount)
            newDay = true
        }
        return newDay
    }
    async gameTick(){
        try{
            if(this.players.length > 0){
                const checkDaily = this.dayTicker()
                for(const player of this.players){
                    const check = await GameRound.checkPlayerStats(player,checkDaily);
                    this.eventQueue = this.eventQueue.concat(check)
                }
            };
        }catch(error){
            console.warn(error)
        }
        for(const event of this.eventQueue){
            if(this.eventQueue.length > 0){
                event();
            }

        }
        console.log('events in queue: [')
        this.eventQueue.forEach((func)=>{console.log(func)})
        console.log(']')
        this.eventQueue = []
    }

    stopGame(){
        clearInterval(this.timer)
        this.timer = null
    }
    gameLoop(){
        console.log('game loop ran')
        console.log('tick')        //gameLoop Here

        this.gameTick()
    }
}

