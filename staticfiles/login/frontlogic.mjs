
        const stats = {
            fire: 0,
            maxFire: 10,
            wood: 0,
            food: 0,
            cloth: 0,
            traps: 0,
            fireRate:5,
            
        }
        function callEvent(event){
            switch (event) {
                case 'addFire':
                    
                    break;
            
                default:
                    break;
            }
        }

function addFire(socket){
    if(stats.fire < 6){
    stats.fire += 5
    }else{
        stats.fire=10
    }
    socket.emit('requestAddfire')
}