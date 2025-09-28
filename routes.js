import express from 'express'
import rooms from './rooms.js'
const app = express()

const test = 0
function statsServer(req, res){
    console.log(`server status checked`)
    res.send("Server Up!")
}

function loginPage(req,res){

console.log("User Logging In!")
res.sendFile('login.html',{root: './staticfiles/login'});

}

function createLobby(req,res){

}
export default {
    statsServer,
    loginPage,
}