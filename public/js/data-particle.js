
const response = await fetch("/mote-particles.html");

if (!response.ok) {
    throw new Error("Could not load Mote particle data.");
}

const html = await response.text();

const match = html.match(/const DATA\s*=\s*"([^"]+)"/);

if (!match) {
    throw new Error("Mote particle DATA not found.");
}

export const DATA = match[1];

console.log("Mote particle data extracted:", DATA.length);
