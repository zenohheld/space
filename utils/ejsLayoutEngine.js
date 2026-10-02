var path = require('path');
var ejs = require('ejs');

/**
 * Minimal Express view engine wrapper for EJS 3.x that supports
 * <% layout('./layout/page.ejs') %> and <%- body %> without the
 * deprecated ejs-locals@1.0.2 (which bundles vulnerable ejs@0.8.8).
 */
module.exports = function ejsLayoutEngine(filePath, options, callback) {
  var layoutPath = null;
  var viewsDir = options.settings && options.settings.views
    ? path.resolve(options.settings.views)
    : path.dirname(path.resolve(filePath));
  var cacheEnabled = Boolean(options.settings && options.settings['view cache']);

  var templateData = Object.assign({}, options, {
    layout: function(relPath) {
      if (typeof relPath === 'string' && relPath.trim()) {
        layoutPath = relPath.trim();
      }
    }
  });

  var renderOpts = {
    filename: filePath,
    root: viewsDir,
    cache: cacheEnabled
  };

  ejs.renderFile(filePath, templateData, renderOpts, function(err, body) {
    if (err) {
      return callback(err);
    }

    if (!layoutPath) {
      return callback(null, body);
    }

    var resolvedLayout = path.resolve(path.dirname(filePath), layoutPath);
    if (!path.extname(resolvedLayout)) {
      resolvedLayout += '.ejs';
    }

    var relativeToViews = path.relative(viewsDir, resolvedLayout);
    if (relativeToViews.startsWith('..') || path.isAbsolute(relativeToViews)) {
      return callback(new Error('Invalid layout path: ' + layoutPath));
    }

    var layoutData = Object.assign({}, options, {
      body: body
    });
    delete layoutData.layout;

    var layoutOpts = {
      filename: resolvedLayout,
      root: viewsDir,
      cache: cacheEnabled
    };

    ejs.renderFile(resolvedLayout, layoutData, layoutOpts, callback);
  });
};
