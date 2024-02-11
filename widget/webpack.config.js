const HtmlWebPackPlugin = require("html-webpack-plugin");
const ExtractTextPlugin = require("extract-text-webpack-plugin");
const autoprefixer = require("autoprefixer");
const UglifyJSPlugin = require("uglifyjs-webpack-plugin");
const CleanWebpackPlugin = require("clean-webpack-plugin");
const webpack = require("webpack");

const modeId = process.argv.indexOf("--mode");
let mode = "development";
if (modeId && process.argv[modeId + 1]) {
    mode = process.argv[modeId + 1];
}

const htmlWebpackPluginApp = new HtmlWebPackPlugin({
    chunks: ["app"],
    template: "./src/index.html",
    filename: "./index.html"
});

const htmlWebpackPluginLoader = new HtmlWebPackPlugin({
    inject: false,
    chunks: ["quizloader"],
    template: "./src/loader.html",
    filename: "./loader.html"
});

const devDefine = new webpack.DefinePlugin({
    INDEXURL: '"http://127.0.0.1:8080"'
});

const prodDefine = new webpack.DefinePlugin({
    INDEXURL: '"https://show.enquiz.io/js"'
    // "INDEXURL":'"https://show-staging.enquiz.io/js"'
    //"INDEXURL":'"http://192.168.88.252/quiz"'
});

const extractStyle = new ExtractTextPlugin("style.css");

const config = () => {
    let wpConfig = {
        entry: {
            app: "./src/app.js",
            quizloader: "./src/quizloader.js"
        },
        output: {
            filename: "[name].js",
            path: __dirname + "/dist"
        },
        module: {
            rules: [
                {
                    test: /\.js$/,
                    exclude: /node_modules/,
                    use: {
                        loader: "babel-loader"
                    }
                },
                {
                    test: /\.css$/,
                    exclude: [/modal\.css/, /loader\.css/],
                    use: ExtractTextPlugin.extract({
                        fallback: "style-loader",
                        use: [
                            {
                                loader: "css-loader",
                                options: {
                                    sourceMap: true
                                }
                            },
                            {
                                loader: "postcss-loader",
                                options: {
                                    plugins: [
                                        autoprefixer({
                                            browsers: ["last 15 version"]
                                        })
                                    ],
                                    sourceMap: true
                                }
                            }
                        ]
                    })
                },
                {
                    test: [/modal\.css$/, /loader\.css$/],
                    use: ["style-loader", "css-loader"]
                },
                {
                    test: /\.sass$/,
                    use: ExtractTextPlugin.extract({
                        fallback: "style-loader",
                        use: [
                            {
                                loader: "css-loader",
                                options: {
                                    sourceMap: true
                                }
                            },
                            {
                                loader: "postcss-loader",
                                options: {
                                    plugins: [
                                        autoprefixer({
                                            browsers: ["last 15 version"]
                                        })
                                    ],
                                    sourceMap: true
                                }
                            },
                            {
                                loader: "sass-loader",
                                options: {
                                    sourceMap: true
                                }
                            }
                        ]
                    })
                },
                {
                    test: /\.(png|jpg|gif|svg)$/,
                    use: [
                        {
                            loader: "file-loader",
                            options: {
                                name: "[name].[ext]"
                            }
                        }
                    ]
                },
                {
                    test: /\.(ttf|eot|woff|woff2)$/,
                    use: {
                        loader: "file-loader",
                        options: {
                            name: "/fonts/[name].[ext]"
                        }
                    }
                }
            ]
        },
        plugins: [htmlWebpackPluginApp, htmlWebpackPluginLoader, extractStyle]
    };

    if (mode === "development") {
        wpConfig["devtool"] = "source-map";
        wpConfig["plugins"].push(devDefine);
        wpConfig["devServer"] = {
            host: "0.0.0.0",
            disableHostCheck: true,
            compress: true,
            port: 8080
        };
    } else {
        wpConfig["plugins"].push(new UglifyJSPlugin());
        wpConfig["plugins"].push(prodDefine);
        wpConfig["plugins"].unshift(new CleanWebpackPlugin(["dist"]));
    }

    return wpConfig;
};

module.exports = config;
