import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_PREFIX,API_SERVE_PREFIX } from '../../config/constant';
import { ResData } from '../api/global';
//import { getToken } from './auth';
//import { useUserStoreWithOut } from '../store/modules/user';
import { useMessage } from '../hooks/useMessage';
// import { WhiteList } from './permission';
// import { usePermissioStoreWithOut } from '/@/store/modules/permission';

const { createMessage } = useMessage();
// baseURL
const BASE_URL = import.meta.env.MODE === 'development' ? API_PREFIX : API_SERVE_PREFIX;

const instance = axios.create({
  baseURL: BASE_URL,
  withCredentials: false,
  timeout: 300000,
});

// 字典类接口内存缓存（刷新页面后失效）
const DICT_CACHE_TTL = 30 * 60 * 1000;
// 空结果短缓存，避免字典暂时为空时一直不刷新
const EMPTY_CACHE_TTL = 60 * 1000;
const DICT_URLS = [
  '/companyBrand/rusume-vue-query-brand-all.action',
  '/companyBrand/rusume-vue-query-companyBrand-Ajax.action',
  '/candidate/resume-vue-query-position.action',
  '/candidate/rusume-vue-query-position-all.action',
  '/candidate/rusume-vue-query-position-ChuMendian.action',
  '/candidate/rusume-vue-query-market-addcity.action',
  '/candidate/query-city-province.action',
  '/candidate/query-city-country.action',
  '/candidate/query-city-Cheiese-city.action',
  '/candidate/resume-vue-query-enterprise-consultant-all.action',
  '/employee-group/resume-vue-get-kpi-week-byym.action',
];

interface CacheEntry {
  expireAt: number;
  data: any;
}

const dictCache = new Map<string, CacheEntry>();
const dictPending = new Map<string, Promise<any>>();

const isDictUrl = (url = '') => DICT_URLS.some((item) => url.includes(item));

// 将请求参数序列化成稳定的缓存 key，含文件等非文本参数时不缓存
const serializeRequestData = (data: any): string | null => {
  if (!data) return '';
  if (data instanceof FormData) {
    const list: string[] = [];
    let hasNonString = false;
    data.forEach((value, key) => {
      if (typeof value !== 'string') {
        hasNonString = true;
        return;
      }
      list.push(`${key}=${value}`);
    });
    return hasNonString ? null : list.sort().join('&');
  }
  if (typeof data === 'string') return data;
  if (typeof data === 'object') {
    const sortedData: Record<string, any> = {};
    Object.keys(data)
      .sort()
      .forEach((key) => {
        sortedData[key] = data[key];
      });
    return JSON.stringify(sortedData);
  }
  return null;
};

const isEmptyInfo = (info: any) => {
  if (info === undefined || info === null) return true;
  if (Array.isArray(info)) return info.length === 0;
  if (typeof info === 'object') return Object.keys(info).length === 0;
  return false;
};

instance.interceptors.request.use(
  (config) => {
    // 接口权限拦截
    // const store = usePermissioStoreWithOut();
    // const { url = '' } = config;
    // if (!WhiteList.includes(url) && store.getIsAdmin === 0) {
    //   if (!store.getAuths.includes(url)) {
    //     console.log('url', url, store.getIsAdmin);
    //     return Promise.reject('没有操作权限');
    //   }
    // }

    // 请求头 token配置
    // const token = getToken();

    // if (token) {
    //   config.headers = {
    //     ...config.headers,
    //     Authorization: token,
    //   };
    //   // config.headers['Authorization'] = token;
    // }

    //config.headers['Authorization'] = token;
    //Content-Type: 'application/x-www-form-urlencoded'
    // const jSessionId='EDF211DB9DADA29222F145746574B88B';
    // config.headers = {
    //       ...config.headers,
    //       "Cookie": `JSESSIONID=${jSessionId}`
    // };
   //config.headers['origin'] = 'http://localhost:3000'
    //config.headers['Content-Type'] = 'multipar/form-data';
    //config.headers['processData'] = 'false';
    //config.headers['X-Requested-With'] = 'XMLHttpRequest';
    //config.headers['Content-Type'] = 'application/x-www-form-urlencoded';
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

instance.interceptors.response.use(
  (response) => {
    const res = response.data as ResData<any>;
    // 正确状态
    if (res.code === 1) {
      return res;
    }

    // 登录失效
    if (res.code === -1) {
      //useUserStoreWithOut().logout();
    }
    // 异常状态
    if (res.code) {
      return res;
    }
    if (res) {
      return res;
    }
    // 异常
    //createMessage.error(res);
    return undefined;
  },
  (error) => {
    console.log('err' + error); // for debug
    // 没权限时，不再重复提示
    if (error === '没有操作权限') return;
    createMessage.error('网络超时，稍后再试吧');
  },
);


const request = <T = any>(
  config: AxiosRequestConfig | string,
  options?: AxiosRequestConfig,
): Promise<T> => {
  const requestConfig: AxiosRequestConfig =
    typeof config === 'string' ? { url: config, ...(options || {}) } : config;

  // 字典类接口：内存缓存 + 同参数并发合流
  const url = requestConfig.url || '';
  const dataKey = isDictUrl(url) ? serializeRequestData(requestConfig.data) : null;
  if (dataKey !== null) {
    const cacheKey = `${url}?${dataKey}`;
    const cached = dictCache.get(cacheKey);
    if (cached && cached.expireAt > Date.now()) {
      return Promise.resolve(cached.data as T);
    }
    if (cached) dictCache.delete(cacheKey);

    const pending = dictPending.get(cacheKey);
    if (pending) return pending as Promise<T>;

    const promise = instance
      .request<T, T>(requestConfig)
      .then((res: any) => {
        if (res && res.code === 1) {
          dictCache.set(cacheKey, {
            expireAt: Date.now() + (isEmptyInfo(res.info) ? EMPTY_CACHE_TTL : DICT_CACHE_TTL),
            data: res,
          });
        }
        return res;
      })
      .finally(() => {
        dictPending.delete(cacheKey);
      });
    dictPending.set(cacheKey, promise);
    return promise as Promise<T>;
  }

  return instance.request<T, T>(requestConfig);
};
export function get<T = any>(config: AxiosRequestConfig, options?: AxiosRequestConfig): Promise<T> {
  return request({ ...config, method: 'GET' }, options);
}

export function post<T = any>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> {
  // console.log(typeof config.data);
  // if (config.data && typeof config.data) {
  //   config.data = stringify(config.data);
  //   // config.headers['Content-Type'] = 'application/x-www-form-urlencoded';
  //   // config.headers['X-Requested-With'] = 'XMLHttpRequest';
  // }
  return request({ ...config, method: 'POST' }, options);
}

export default request;
export type { AxiosInstance, AxiosResponse };
