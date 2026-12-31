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
 SC.TURN_API='';
 SC.TURN=[];
 // 0.30.22: the official copy's address, where build.json is published (e.g. 'https://yourname.github.io/mash/').
 // Left empty, any *.github.io address counts as official and checks itself against its own build.json.
 SC.OFFICIAL_URL='https://odo123445.github.io/mobileAsh/';
 // Co-op: what the host does with a guest whose build doesn't match the official one: 'refuse' or 'mark'.
 SC.BUILD_POLICY='refuse';
})();
