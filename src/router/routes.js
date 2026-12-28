import HomePage from '@/pages/HomePage.vue'
import HubLayout from '@/layouts/HubLayout.vue'
import MapPage from '@/pages/MapPage.vue'
import ShopPage from '@/pages/ShopPage.vue'
import AlbumPage from '@/pages/AlbumPage.vue'
import GamePage from '@/pages/GamePage.vue'

export default [
  { path: '/', component: HomePage },
  { path: '/pat', component: HubLayout, children: [
    { path: '', component: MapPage },
    { path: '/rabotilnica', component: ShopPage },
    { path: '/album', component: AlbumPage }
  ] },
  { path: '/nivo/:id', component: GamePage, props: (r) => ({ id: Number(r.params.id) }) },
  { path: '/:rest(.*)*', redirect: '/' }
]
