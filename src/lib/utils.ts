export function getPlayableLink(item: any) {
  if (!item) return "";
  if (item.sources && item.sources.length > 0) return item.sources[0].url; 
  if (item.videoUrl) return item.videoUrl; 
  if (item.url) return item.url;

  if (item.seasons) {
      let seasonsArray = Array.isArray(item.seasons) ? item.seasons : Object.values(item.seasons);
      for (let s of seasonsArray as any[]) {
          if (s && s.episodes) {
              let epArray = Array.isArray(s.episodes) ? s.episodes : Object.values(s.episodes);
              for (let e of epArray as any[]) {
                  if (e && e.url) return e.url;
                  if (e && e.videoUrl) return e.videoUrl;
              }
          }
      }
  }
  return "";
}

export function checkIsEmbed(url: string) {
  if (!url) return false;
  return url.includes('youtube.com') || url.includes('youtu.be') || url.includes('embed') || url.includes('iframe');
}

export function isItemUpcoming(item: any) {
  if(!item.isUpcoming) return false; 
  if(!item.releaseDate) return true; 
  let releaseTime = new Date(item.releaseDate).getTime();
  let currentTime = new Date().getTime();
  return currentTime < releaseTime; 
}
