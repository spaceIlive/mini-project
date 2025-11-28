// Service that validates youtube links and fetches oEmbed metadata
const axios = require('axios');

function extractYouTubeId(url) {
	// Support youtu.be and youtube.com/watch?v= and /embed/
	const regex = /(?:https?:\/\/)?(?:www\.)?(?:m\.)?(?:(?:youtube\.com\/(?:(?:watch\?v=)|(?:embed\/)))|youtu\.be\/)([A-Za-z0-9_-]{11})/;
	const m = url.match(regex);
	return m ? m[1] : null;
}

async function fetchYouTubeMeta(url) {
	const id = extractYouTubeId(url);
	if (!id) throw new Error('Not a YouTube link');
	const videoUrl = `https://www.youtube.com/watch?v=${id}`;
	// Use oEmbed (no API key) to get title and thumbnail
	const resp = await axios.get("https://www.youtube.com/oembed", {
      params: { url: videoUrl, format: "json" }, timeout: 5000
    });
	const title = resp.data.title;
	// oEmbed provides thumbnail_url
	const thumbnailUrl = resp.data.thumbnail_url;
	return { url: videoUrl, title, thumbnailUrl };
}

module.exports = { extractYouTubeId, fetchYouTubeMeta };
