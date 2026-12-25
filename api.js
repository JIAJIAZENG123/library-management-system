/**
 * api.js —— 前后端通信统一入口
 *
 * 这个文件只做一件事：把"怎么跟后端说话"集中管理，页面其他代码不用关心细节。
 *
 * API_MODE 两种模式：
 *   - 'local'  ：演示模式，数据全部存在浏览器 localStorage 里，不联网。部署到 GitHub Pages 用这个；
 *   - 'online' ：联调模式，真的通过 axios 请求 Spring Boot（默认 http://localhost:8080）。
 *
 * 切换方式（任选一种）：
 *   1. 改下面 CONFIG.mode 的值；
 *   2. 网址后面加 ?api=online 或 ?api=local，只在本次打开生效，适合现场演示时临时切换。
 */
(function () {
    'use strict';                                  //开启严格模式：写错变量名会立刻报错，而不是悄悄失败

    var CONFIG = {
        mode: 'local',                             //当前模式，默认演示模式（GitHub Pages 上后端连不上，只能本地存）
        baseURL: 'http://localhost:8080'           //后端地址，Spring Boot 默认端口 8080
    };

    //下面这段：读网址里的 ?api=xxx 参数，用来临时覆盖上面的默认模式
    try {
        var params = new URLSearchParams(window.location.search);   //取出问号后面的参数
        var modeParam = params.get('api');                          //读 api 参数的值
        if (modeParam === 'online' || modeParam === 'local') {      //只接受这两个合法值，防止乱传
            CONFIG.mode = modeParam;
        }
    } catch (ignore) {
        /* 老浏览器不认识 URLSearchParams 时直接跳过，继续用默认模式 */
    }

    var TOKEN_KEY = 'library_token';               //JWT 令牌存在 sessionStorage 时用的键名，关掉标签页就失效

    //如果 axios 没加载成功（比如网络问题），降级成一个"假对象"，保证页面不白屏
    if (typeof axios === 'undefined') {
        window.LibraryApi = {
            mode: CONFIG.mode,
            baseURL: CONFIG.baseURL,
            available: false,                      //标记：在线能力不可用
            getToken: function () { return sessionStorage.getItem(TOKEN_KEY); },
            setToken: function (token) { sessionStorage.setItem(TOKEN_KEY, token); },
            clearToken: function () { sessionStorage.removeItem(TOKEN_KEY); }
        };
        return;                                    //后面的代码不再执行
    }

    //创建一个专属的 axios 实例，预先配好后端地址、超时时间、请求格式
    var http = axios.create({
        baseURL: CONFIG.baseURL,                   //以后写 http.get('/api/books') 会自动拼成完整地址
        timeout: 12000,                            //超过 12 秒没响应就算失败，避免页面一直转圈
        headers: { 'Content-Type': 'application/json' }   //告诉后端：我发的是 JSON
    });

    //请求拦截器：每次发请求之前自动执行，作用是"自动带上登录令牌"
    http.interceptors.request.use(function (config) {
        var token = sessionStorage.getItem(TOKEN_KEY);      //从浏览器里取出登录后保存的令牌
        if (token) {
            config.headers.Authorization = 'Bearer ' + token;   //按后端约定拼成 Bearer xxx 放进请求头
        }
        return config;                             //必须 return，否则请求发不出去
    });

    //响应拦截器（成功分支）：后端统一返回 { code, message, data }，这里把外壳剥掉，只留 data
    http.interceptors.response.use(function (response) {
        var body = response.data;                  //后端返回的原始 JSON
        if (body && typeof body.code === 'number' && body.code !== 0) {   //code 不是 0 代表业务失败
            return Promise.reject(new Error(body.message || '请求失败'));  //转成异常，交给页面 catch 显示提示
        }
        return body;                               //成功：把整个 { code, message, data } 交给调用方
    }, function (error) {
        //响应拦截器（失败分支）：网络断了、后端没启动、401 没登录等都会走到这里
        var message = '网络请求失败，请确认后端服务已启动';   //默认提示，最常见原因就是后端没起
        if (error && error.response) {             //有响应说明服务器收到了请求，只是状态码不对
            var data = error.response.data;
            message = (data && data.message) || ('请求失败（HTTP ' + error.response.status + '）');
            if (error.response.status === 401) {   //401 = 令牌无效或过期，清掉本地令牌，下次会要求重新登录
                sessionStorage.removeItem(TOKEN_KEY);
            }
        } else if (error && error.message) {
            message = error.message;               //超时、跨域被拦等没有响应体的情况
        }
        var wrapped = new Error(message);          //统一包成 Error，页面只需 catch 后取 message 弹提示
        wrapped.response = error && error.response;   //保留原始响应，个别地方需要判断状态码
        return Promise.reject(wrapped);
    });

    //把能力挂到 window 上，main.js 里通过 window.LibraryApi 使用
    window.LibraryApi = {
        mode: CONFIG.mode,                         //当前模式，main.js 用它决定走本地还是走后端
        baseURL: CONFIG.baseURL,                   //后端地址，显示在"演示模式"提示里
        available: true,                           //标记：axios 已就绪
        http: http,                                //axios 实例，调用方式：http.get/post/put/delete
        tokenKey: TOKEN_KEY,                       //令牌键名，退出登录时要用
        getToken: function () { return sessionStorage.getItem(TOKEN_KEY); },      //读令牌
        setToken: function (token) { sessionStorage.setItem(TOKEN_KEY, token); }, //登录成功后存令牌
        clearToken: function () { sessionStorage.removeItem(TOKEN_KEY); }         //退出登录时删令牌
    };
})();
