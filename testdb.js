const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

async function checkDNS() {
    try {
        const result = await dns.promises.resolveSrv(
            "_mongodb._tcp.cluster0.z2gckum.mongodb.net"
        );

        console.log("MongoDB DNS working!");
        console.log(result);

    } catch (err) {
        console.log("DNS Error:", err);
    }
}

checkDNS();