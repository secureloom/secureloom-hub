import config from '../config.js';
import learn from './learn.js';
import resources from './resources.js';
import build from './build.js';
import news from './news.js';
export default [learn, resources, build, news].filter(f => config.features[f.id]);
