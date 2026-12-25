/**
 * api.js —— 前后端通信统一入口
 *
 * API_MODE 说明：
 *   - 'local'  ：演示模式，数据全部保存在浏览器 localStorage，部署到 GitHub Pages 时使用；
 *   - 'online' ：联调模式，通过 axios 请求 Spring Boot 后端（默认 http://localhost:8080）。
 *
 * 切换方式（任选其一）：
 *   1. 修改下方 CONFIG.mode；
 *   2. 在地址栏追加 ?api=online 或 ?api=local 临时切换（便于录制演示视频）。
 */
(function () {
    'use strict';

    var CONFIG = {
        mode: 'local',
        baseURL: 'http://localhost:8080'
    };

    try {
        var params = new URLSearchParams(window.location.search);
        var modeParam = params.get('api');
        if (modeParam === 'online' || modeParam === 'local') {
            CONFIG.mode = modeParam;
        }
    } catch (ignore) {
        /* 旧浏览器不支持 URLSearchParams 时忽略 */
    }

    var TOKEN_KEY = 'library_token';

    if (typeof axios === 'undefined') {
        window.LibraryApi = {
            mode: CONFIG.mode,
            baseURL: CONFIG.baseURL,
            available: false,
            getToken: function () { return sessionStorage.getItem(TOKEN_KEY); },
            setToken: function (token) { sessionStorage.setItem(TOKEN_KEY, token); },
            clearToken: function () { sessionStorage.removeItem(TOKEN_KEY); }
        };
        return;
    }

    var http = axios.create({
        baseURL: CONFIG.baseURL,
        timeout: 12000,
        headers: { 'Content-Type': 'application/json' }
    });

    // 请求拦截：自动携带 JWT
    http.interceptors.request.use(function (config) {
        var token = sessionStorage.getItem(TOKEN_KEY);
        if (token) {
            config.headers.Authorization = 'Bearer ' + token;
        }
        return config;
    });

    // 响应拦截：统一剥离 { code, message, data } 外壳并处理错误
    http.interceptors.response.use(function (response) {
        var body = response.data;
        if (body && typeof body.code === 'number' && body.code !== 0) {
            return Promise.reject(new Error(body.message || '请求失败'));
        }
        return body;
    }, function (error) {
        var message = '网络请求失败，请确认后端服务已启动';
        if (error && error.response) {
            var data = error.response.data;
            message = (data && data.message) || ('请求失败（HTTP ' + error.response.status + '）');
            if (error.response.status === 401) {
                sessionStorage.removeItem(TOKEN_KEY);
            }
        } else if (error && error.message) {
            message = error.message;
        }
        var wrapped = new Error(message);
        wrapped.response = error && error.response;
        return Promise.reject(wrapped);
    });

    window.LibraryApi = {
        mode: CONFIG.mode,
        baseURL: CONFIG.baseURL,
        available: true,
        http: http,
        tokenKey: TOKEN_KEY,
        getToken: function () { return sessionStorage.getItem(TOKEN_KEY); },
        setToken: function (token) { sessionStorage.setItem(TOKEN_KEY, token); },
        clearToken: function () { sessionStorage.removeItem(TOKEN_KEY); }
    };
})();
