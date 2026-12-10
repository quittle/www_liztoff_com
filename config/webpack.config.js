const CopyWebpackPlugin = require("copy-webpack-plugin");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const FaviconsWebpackPlugin = require("favicons-webpack-plugin");
const { FONT_REGEX, IMAGE_REGEX, SASS_REGEX, SMALL_ICONS } = require("./webpack-utils");

// "." is the home page; the rest are subpages served from identical HTML.
const PAGES = [
    ".",
    "about-me",
    "resume",
    "contact",
    "recommendations",
    "editorial-and-brand-copy",
    "other-projects",
    "aila-emails",
    "aila-flyers",
    "aila-other-projects",
    "conversational-and-relatable",
    "vivid-and-descriptive",
    "out-of-the-box-and-creative",
    "elevated-and-knowledgeable",
];

module.exports = {
    mode: "development",

    // Enable sourcemaps for debugging webpack's output.
    devtool: "inline-source-map",
    devServer: {
        static: "./dist",
    },
    // Generate identical files for each subfile
    entry: Object.fromEntries(PAGES.map((name) => [`${name}/index`, "./src/index.ts"])),
    output: {
        publicPath: "/",
        // Only ever generate a single js file
        filename: "index-[contenthash].js",
    },

    resolve: {
        // Add '.ts' and '.tsx' as resolvable extensions.
        extensions: [".ts", ".js"],
    },

    plugins: [
        // One plugin per page so each page can declare its own canonical URL;
        // the pages are otherwise identical.
        ...PAGES.map(
            (name) =>
                new HtmlWebpackPlugin({
                    template: "!!ejs-compiled-loader?!src/index.html",
                    filename: `${name}/index.html`,
                    chunks: [`${name}/index`],
                    templateParameters: {
                        canonicalUrl:
                            name === "." ? "https://liztoff.com" : `https://liztoff.com/${name}`,
                    },
                })
        ),
        new FaviconsWebpackPlugin({
            logo: "./src/images/favicon-lt.png",
            prefix: "/",
            favicons: {
                appName: "Liz Toff",
                icons: SMALL_ICONS,
                developerName: null,
                developerURL: null,
            },
        }),
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: "src/assets/static",
                    to: ".",
                    globOptions: { dot: true },
                },
            ],
        }),
    ],

    module: {
        rules: [
            {
                test: /\.ts(x?)$/,
                exclude: /node_modules/,
                use: [
                    {
                        loader: "babel-loader",
                        options: {
                            presets: ["@babel/preset-env"],
                            plugins: ["@babel/plugin-transform-runtime"],
                        },
                    },
                    {
                        loader: "ts-loader",
                        options: {
                            configFile: "config/tsconfig.json",
                        },
                    },
                ],
            },
            // All output '.js' files will have any sourcemaps re-processed by 'source-map-loader'.
            {
                enforce: "pre",
                test: /\.js$/,
                loader: "source-map-loader",
            },
            {
                test: SASS_REGEX,
                use: [
                    // Creates loads the CSS via JS
                    "style-loader",
                    // Translates CSS into CommonJS
                    "css-loader",
                    {
                        loader: "postcss-loader",
                        options: {
                            postcssOptions: {
                                plugins: ["postcss-preset-env"],
                            },
                        },
                    },
                    // Compiles Sass to CSS
                    "sass-loader",
                ],
            },
            {
                test: /src\/html\/.*\.html$/,
                loader: "html-loader",
                options: {
                    esModule: false,
                    sources: {
                        list: [
                            // All default supported tags and attributes
                            "...",
                            {
                                tag: "a",
                                attribute: "href",
                                type: "src",
                            },
                        ],
                    },
                },
            },
            {
                test: IMAGE_REGEX,
                type: "asset/resource",
                generator: {
                    filename: "i/[hash][ext]",
                },
            },
            {
                test: FONT_REGEX,
                type: "asset/resource",
                generator: {
                    filename: "f/[hash][ext]",
                },
            },
            {
                test: /\.pdf$/,
                type: "asset/resource",
                generator: {
                    filename: "[name][ext]",
                },
            },
        ],
    },
};
