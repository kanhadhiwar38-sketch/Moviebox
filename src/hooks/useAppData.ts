import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { db } from '../lib/firebase';
import { getPlayableLink, checkIsEmbed, isItemUpcoming } from '../lib/utils';

export function useAppData() {
  const [movies, setMovies] = useState<any[]>([]);
  const [anime, setAnime] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("Fetching AppConfig/MovieDBDetails...");
    const configRef = ref(db, 'AppConfig/MovieDBDetails');
    
    const unsubscribe = onValue(configRef, (snapshot) => {
      if (snapshot.exists()) {
        const secConfig = snapshot.val();
        console.log("Secondary DB Config found:", secConfig);
        
        const secFirebaseConfig = {
            apiKey: secConfig.apiKey,
            databaseURL: secConfig.databaseUrl || secConfig.databaseURL,
            projectId: secConfig.projectId,
            appId: secConfig.appId
        };
        
        let secApp = getApps().find(a => a.name === "MovieDBApp");
        if (!secApp) { 
            secApp = initializeApp(secFirebaseConfig, "MovieDBApp"); 
        }
        
        const secDb = getDatabase(secApp);
        
        let mLoaded = false;
        let aLoaded = false;
        let cLoaded = false;

        const checkDone = () => {
            if (mLoaded && aLoaded && cLoaded) {
                setLoading(false);
            }
        };

        onValue(ref(secDb, 'movies'), (snap) => {
            const data = snap.val();
            console.log("Movies loaded:", data ? Object.keys(data).length : 0);
            setMovies(data ? Object.values(data).map((m: any) => ({...m, type: 'movie'})) : []);
            mLoaded = true;
            checkDone();
        });
        
        onValue(ref(secDb, 'anime'), (snap) => {
            const data = snap.val();
            console.log("Anime loaded:", data ? Object.keys(data).length : 0);
            setAnime(data ? Object.values(data).map((a: any) => ({...a, type: 'anime'})) : []);
            aLoaded = true;
            checkDone();
        });
        
        onValue(ref(secDb, 'categories'), (snap) => {
            const data = snap.val();
            console.log("Categories loaded:", data ? Object.keys(data).length : 0);
            setCategories(data ? Object.values(data) : []);
            cLoaded = true;
            checkDone();
        });
        
      } else {
        console.error("AppConfig/MovieDBDetails does not exist!");
        setLoading(false);
      }
    }, (error) => {
        console.error("Error fetching primary config:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Process data for UI
  const allContent = [...movies, ...anime].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  
  const upcomingList = allContent.filter(isItemUpcoming);
  const releasedList = allContent.filter(item => !isItemUpcoming(item));

  let banners = releasedList.filter(item => item.placements?.isBanner).map(item => ({
    title: item.title || "Unknown Title",
    badge: item.placements?.isTrending ? "TRENDING" : "FEATURED",
    type: item.type,
    img: item.poster || item.banner || item.image,
    isEmbed: checkIsEmbed(getPlayableLink(item)),
    src: getPlayableLink(item),
    isNew: item.placements?.isNew,
    language: item.language,
    isPremium: item.isPremium || false,
    desc: item.description || item.desc,
    rating: item.rating,
    originalItem: item
  }));

  // Fallback if no banners are explicitly set
  if (banners.length === 0 && releasedList.length > 0) {
      banners = releasedList.slice(0, 5).map(item => ({
        title: item.title || "Unknown Title",
        badge: "FEATURED",
        type: item.type,
        img: item.poster || item.banner || item.image,
        isEmbed: checkIsEmbed(getPlayableLink(item)),
        src: getPlayableLink(item),
        isNew: true,
        language: item.language,
        isPremium: item.isPremium || false,
        desc: item.description || item.desc,
        rating: item.rating,
        originalItem: item
      }));
  }

  const top10Movies = releasedList.filter(i => i.type === 'movie' && i.placements?.isTop10).slice(0, 10).map((item, idx) => ({
    ...item, badge: `#${idx + 1}`
  }));

  const top10Anime = releasedList.filter(i => i.type === 'anime' && i.placements?.isTop10).slice(0, 10).map((item, idx) => ({
    ...item, badge: `#${idx + 1}`
  }));

  const dynamicCategories: any[] = [];

  if (upcomingList.length > 0) {
    dynamicCategories.push({ title: "⏳ Upcoming Releases", items: upcomingList });
  }
  if (top10Movies.length > 0) {
    dynamicCategories.push({ title: "Top 10 Movies", items: top10Movies });
  }
  if (top10Anime.length > 0) {
    dynamicCategories.push({ title: "Top 10 Anime", items: top10Anime });
  }

  categories.forEach(cat => {
    const catName = cat.name || cat.title || cat;
    const itemsInThisCat = releasedList.filter(item => item.categories?.includes(catName)).slice(0, 150);
    if (itemsInThisCat.length > 0) {
      dynamicCategories.push({ title: catName, items: itemsInThisCat });
    }
  });

  // Fallback if no categories are found or matched
  if (dynamicCategories.length === 0 && releasedList.length > 0) {
      const justMovies = releasedList.filter(i => i.type === 'movie');
      const justAnime = releasedList.filter(i => i.type === 'anime');
      if (justMovies.length > 0) dynamicCategories.push({ title: "All Movies", items: justMovies });
      if (justAnime.length > 0) dynamicCategories.push({ title: "All Anime", items: justAnime });
  }

  return { banners, dynamicCategories, loading, allContent };
}
