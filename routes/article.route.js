const express = require('express');

const { postArticle , 
        getAllArticle ,
        getArticleById,
        updateArticleById,
        deleteArticleById,
        getBySearch
} = require ("../controllers/article.controller");
const requireAuth = require('../middlewares/auth');

const router = express.Router();

router.post ('/articles', requireAuth, postArticle);
router.get ('/articles', requireAuth, getAllArticle);
router.get ('/articles/:id', requireAuth, getArticleById);
router.put ('/articles/:id', updateArticleById);
router.delete ('/articles/:id', deleteArticleById);
router.get ('/search', getBySearch);

module.exports = router;