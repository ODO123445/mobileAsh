// mAsh — network settings for the standalone (GitHub Pages) build.
// Players find each other through the free public PeerJS broker (0.peerjs.com), then connect browser-to-browser over WebRTC.
// To use your own PeerServer, fill in PEER, e.g. {host:'my-peer-server.example.com', port:443, path:'/', secure:true}.
// For local testing you can also add ?peerhost=localhost:9000 to the page URL.
(function(){const SC=globalThis.SC=globalThis.SC||{};
 SC.PEER=null;
 // STUN lets browsers find their public address. Several, in case one is down.
 SC.ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun2.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}];
 // A TURN relay carries the game when two networks won't let browsers connect directly
 // (the "Could not reach the host" timeout). Set ONE of these for everyone who plays from this site:
 //  - TURN_API: a credentials URL, e.g. Metered Open Relay (free account, 20 GB/month):
 //      'https://YOURAPP.metered.live/api/v1/turn/credentials?apiKey=YOUR_API_KEY'
 //  - TURN: fixed servers, e.g. [{urls:'turn:your.turn.server:3478',username:'user',credential:'pass'}]
 // Players can also add their own relay in the game: title screen → Network settings, or Settings → Multiplayer.
 SC.TURN_API='https://ashturnserver.metered.live/api/v1/turn/credentials?apiKey=549cd760066393800c1a5d413c9d729fb17b';
 SC.TURN=[];
})();